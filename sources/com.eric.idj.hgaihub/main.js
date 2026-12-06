// 黄瓜短剧 AI 站（hgaihub.com）· iDuanJu idj1 短剧插件
// 首页/分类/搜索/详情均为服务端渲染 HTML；详情与播放数据在 #videoInitialData 的 JSON 里。
// 每一集有独立地址 /video/<id>/ep-<n>/，播放时现取，避免使用过期的签名地址。
const ORIGIN = 'https://hgaihub.com';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// 只有主站和地址发布页是固定的；aaa.hzeqbmes.cc 这类镜像会轮换，必须从发布页现取。
const MIRRORS_KEY = 'mirrors';
const HOST_KEY = 'host';
const RELEASE_PAGES = [
  // hgdja1.com 是新增的最新地址中转入口，优先读取；原发布页继续保留作回退。
  { url: 'https://hgdja1.com/' },
  // hgdja4 的 go-home 支持 Range，域名在页面末尾，只取尾部可省流量。
  { url: 'https://hgdja4.com/go-home/', tail: 65536 },
  { url: 'https://hgaihub.com/go-home/' },
  { url: 'https://hgdja4.com/' }
];
// 发布页里这些是跳转/统计/图床/旧站域名，不能当站点入口。
const EXCLUDED_HOST_RE = /(^|\.)(gmail\.com|x\.com|gitlab\.com|googletagmanager\.com|telegram\.org|t\.me|mmgbaa\.cn|hgdju\.com|hgdja1\.com|hgdja4\.com|0v2zng-t1t1\.icu)$/i;

const CATEGORIES = [
  { id: 'newest', name: '最新上新' , group: '栏目' },
  { id: 'yuanchuang', name: '黄瓜原创' , group: '栏目' },
  { id: 'duanju', name: 'AI短剧' , group: '栏目' },
  { id: 'manju', name: 'AI漫剧' , group: '栏目' },
  // 官网热门标签分类，使用无冒号 ID，兼容宿主分类路由。
  { id: 'tag-dushi', name: '都市' , group: '栏目' },
  { id: 'tag-shunv', name: '熟女' , group: '栏目' },
  { id: 'tag-luanlun', name: '乱伦' , group: '栏目' },
  { id: 'tag-lvmao', name: '绿帽' , group: '栏目' },
  { id: 'tag-nixi', name: '逆袭' , group: '栏目' }
];

function clean(value) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
}

function textOf(node) {
  return node ? clean(node.text()) : '';
}

function attrOf(node, name) {
  return node ? clean(node.attr(name)) : '';
}

function absolute(url) {
  const u = clean(url);
  if (!u) return '';
  if (u.indexOf('//') === 0) return 'https:' + u;
  if (/^https?:\/\//i.test(u)) return u.replace(/^http:\/\//i, 'https://');
  if (u.charAt(0) === '/') return ORIGIN + u;
  return '';
}

// 站点已把封面迁到 R2/CDN 图床：列表卡片 img 的 data-src 才是真实封面，
// 旧的 /share/video/<id>/cover 分享接口现在会直接返回 503，只能作为最后兜底。
function coverFor(base, id) {
  return base + '/share/video/' + id + '/cover';
}

const IMAGE_PLACEHOLDER_RE = /(?:^data:|^blob:|cover-placeholder|\/static\/web\/images\/)/i;

/** 把 img 的懒加载真实地址（data-src > data-original > src）转成绝对 URL。 */
function imageSrc(node, base) {
  if (!node) return '';
  const raw = clean(attrOf(node, 'data-src') || attrOf(node, 'data-original') || attrOf(node, 'src'));
  if (!raw || IMAGE_PLACEHOLDER_RE.test(raw)) return '';
  if (raw.indexOf('//') === 0) return 'https:' + raw;
  if (/^https?:\/\//i.test(raw)) return raw.replace(/^http:\/\//i, 'https://');
  if (raw.charAt(0) === '/') return (clean(base) || ORIGIN).replace(/\/+$/, '') + raw;
  return '';
}

// 站点图床返回的是 AES-128-CBC NoPadding 整包密文（与黄果 AI / 野果同一套媒体密钥），
// 浏览器靠 crypto-worker 解密。插件把同一组参数交给宿主原生解密，避免拿到密文直接解码失败。
const MEDIA_KEY = 'f5d965df75336270';
const MEDIA_IV = '97b60394abc2fbe1';

function coverTransform() {
  return { type: 'aes', key: MEDIA_KEY, iv: MEDIA_IV, keyEncoding: 'utf8', mode: 'cbc', padding: 'none' };
}

/** 写入真实封面并附带解密参数；找不到真实封面时才退回分享接口（该接口已 503）。 */
function applyCover(target, node, base, id) {
  const cover = imageSrc(node, base);
  if (!cover) {
    target.cover = coverFor(base, id || target.id);
    return;
  }
  target.cover = cover;
  target.coverHeaders = { Referer: (clean(base) || ORIGIN).replace(/\/+$/, '') + '/' };
  target.coverTransform = coverTransform();
  // 兼容只读取通用 transform 字段的旧版宿主。
  target.transform = coverTransform();
}

function remarksOf(node) {
  const m = /(更新至\s*\d+\s*集|全\s*\d+\s*集)/.exec(textOf(node));
  return m ? m[1].replace(/\s+/g, '') : '';
}

function isSitePage(body) {
  // 正常页面一定有剧集卡片或详情数据；发布页/拦截页没有。
  return /hg-drama-card|videoInitialData/.test(String(body || ''));
}

/** 上次成功入口 + 发布页更新下来的备用域名 + 主站。 */
function candidateHosts() {
  const out = [];
  function push(value) {
    const base = clean(value).replace(/\/+$/, '');
    if (!/^https:\/\/[a-z0-9.-]+$/i.test(base) || out.indexOf(base) !== -1) return;
    out.push(base);
  }
  push(host.storage.get(HOST_KEY));
  const mirrors = host.storage.get(MIRRORS_KEY);
  if (Array.isArray(mirrors)) for (let i = 0; i < mirrors.length; i++) push(mirrors[i]);
  push(ORIGIN);
  return out;
}

async function requestPage(base, path, timeout) {
  const url = path.indexOf('http') === 0 ? path : base + path;
  const res = await host.http.request({
    url: url,
    headers: {
      'User-Agent': USER_AGENT,
      Referer: base + '/',
      'Accept-Language': 'zh-CN,zh;q=0.9'
    },
    timeout: timeout || 12000
  });
  if (!res || res.status < 200 || res.status >= 300) {
    throw host.error(res && res.status === 404 ? 'E_NOT_FOUND' : 'E_HTTP',
      '入口 ' + base + ' 返回 HTTP ' + (res ? res.status : 0));
  }
  const body = String(res.body || '');
  if (!isSitePage(body)) throw host.error('E_PARSE', base + ' 不是可用的站点页面');
  return { body: body, url: res.url || url, base: base };
}

/** 从发布页 HTML/JSON/脚本内容里收集已声明权限的站点域名。 */
function collectHosts(body, found) {
  // 同时支持完整 URL、协议相对 URL，以及 JSON 中单独列出的域名。
  const re = /(?:(?:https?:)?\/\/)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?::\d+)?(?:[/:?#][^\s"'<>\\]*)?/gi;
  let m;
  while ((m = re.exec(String(body || ''))) !== null) {
    const name = String(m[1] || '').toLowerCase().replace(/\.$/, '');
    const base = 'https://' + name;
    if (!name || EXCLUDED_HOST_RE.test(name) || base === ORIGIN || found.indexOf(base) !== -1) continue;
    // 不采纳邮箱、统计域名或未在 manifest 中声明权限的任意外部域名。
    if (!host.http.allowed(base + '/')) continue;
    found.push(base);
  }
  return found;
}

function resolveReleaseResource(raw, pageURL) {
  const value = clean(raw).replace(/\\\//g, '/');
  if (!value || /^(?:data:|blob:|javascript:|mailto:)/i.test(value)) return '';
  if (/^https?:\/\//i.test(value)) return value;
  if (value.indexOf('//') === 0) return 'https:' + value;
  const origin = /^https:\/\/[^/]+/i.exec(pageURL);
  if (!origin) return '';
  if (value.charAt(0) === '/') return origin[0] + value;
  return origin[0] + '/' + value.replace(/^\.\//, '');
}

/** 从发布页脚本及脚本中声明的同源配置接口读取动态线路配置。 */
function releaseResources(body, pageURL) {
  const source = String(body || '');
  const urls = [];
  function add(raw) {
    const url = resolveReleaseResource(raw, pageURL);
    if (!url || urls.indexOf(url) !== -1) return;
    // 仅访问发布页自身的脚本/配置接口，不跟随页面注入的第三方请求。
    const pageOrigin = /^https:\/\/[^/]+/i.exec(pageURL);
    if (pageOrigin && url.indexOf(pageOrigin[0] + '/') !== 0) return;
    urls.push(url);
  }
  let m;
  const scriptRe = /<script\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
  while ((m = scriptRe.exec(source)) !== null && urls.length < 8) add(m[1]);
  // 兼容以 iframe 或 data/config JSON 文件承载线路数据的发布页。
  const resourceRe = /<(?:iframe|link)\b[^>]*?(?:\bsrc|\bhref)\s*=\s*["']([^"']*(?:config|line|route|domain|address)[^"']*)["'][^>]*>/gi;
  while ((m = resourceRe.exec(source)) !== null && urls.length < 8) add(m[1]);
  return urls;
}

function releaseInlineScripts(body) {
  const scripts = [];
  const re = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(String(body || ''))) !== null && scripts.length < 8) {
    if (clean(m[1])) scripts.push(m[1]);
  }
  return scripts;
}

function releaseConfigEndpoints(scriptBody, pageURL) {
  const source = String(scriptBody || '');
  const urls = [];
  const re = /(?:fetch|axios\.(?:get|post)|url|api|config|line|route|domain|address)\s*[:=(]\s*["']([^"']{1,240})["']/gi;
  let m;
  while ((m = re.exec(source)) !== null && urls.length < 12) {
    const url = resolveReleaseResource(m[1], pageURL);
    if (!url || urls.indexOf(url) !== -1) continue;
    const pageOrigin = /^https:\/\/[^/]+/i.exec(pageURL);
    if (pageOrigin && url.indexOf(pageOrigin[0] + '/') !== 0) continue;
    if (/\.(?:js|css|png|jpe?g|svg|woff2?)(?:[?#]|$)/i.test(url)) continue;
    urls.push(url);
  }
  return urls;
}

/**
 * 读取地址发布页，拿到当前最新的备用域名并覆盖写入插件存储。
 * 只认第一个能成功返回的发布页，避免每次播放都等多个页面超时。
 */
async function discoverHosts() {
  const found = [];
  for (let i = 0; i < RELEASE_PAGES.length; i++) {
    const page = RELEASE_PAGES[i];
    try {
      const headers = { 'User-Agent': USER_AGENT, 'Accept-Language': 'zh-CN,zh;q=0.9' };
      if (page.tail) headers.Range = 'bytes=-' + page.tail;
      const res = await host.http.request({ url: page.url, headers: headers, timeout: 5000 });
      if (res && res.status >= 200 && res.status < 300) {
        const pageBody = String(res.body || '');
        const releasePageURL = res.url || page.url;
        collectHosts(pageBody, found);
        // hgdja1.com 的线路区域由前端异步加载；仅扫描发布页同源脚本/配置接口。
        if (!found.length) {
          const inlineScripts = releaseInlineScripts(pageBody);
          for (let i = 0; i < inlineScripts.length && !found.length; i++) {
            const endpoints = releaseConfigEndpoints(inlineScripts[i], releasePageURL);
            for (let e = 0; e < endpoints.length && !found.length; e++) {
              try {
                const config = await host.http.request({
                  url: endpoints[e],
                  headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json,text/plain,*/*' },
                  timeout: 5000
                });
                if (config && config.status >= 200 && config.status < 300) {
                  collectHosts(config.body, found);
                }
              } catch (ignored) {}
            }
          }
          const assets = releaseResources(pageBody, releasePageURL);
          for (let a = 0; a < assets.length && !found.length; a++) {
            try {
              const asset = await host.http.request({
                url: assets[a],
                headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'zh-CN,zh;q=0.9' },
                timeout: 5000
              });
              if (!asset || asset.status < 200 || asset.status >= 300) continue;
              const assetBody = String(asset.body || '');
              collectHosts(assetBody, found);
              if (!found.length) {
                const endpoints = releaseConfigEndpoints(assetBody, releasePageURL);
                for (let e = 0; e < endpoints.length && !found.length; e++) {
                  try {
                    const config = await host.http.request({
                      url: endpoints[e],
                      headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json,text/plain,*/*' },
                      timeout: 5000
                    });
                    if (config && config.status >= 200 && config.status < 300) {
                      collectHosts(config.body, found);
                    }
                  } catch (ignored) {}
                }
              }
            } catch (ignored) {}
          }
        }
      }
      // Range 被忽略或页面改版导致尾部没有域名时，完整再取一次。
      if (!found.length && page.tail) {
        const full = await host.http.request({
          url: page.url,
          headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'zh-CN,zh;q=0.9' },
          timeout: 8000
        });
        if (full && full.status >= 200 && full.status < 300) collectHosts(full.body, found);
      }
      if (found.length) break;
      host.log('发布页未提取到已授权的站点域名：' + page.url);
    } catch (e) {
      host.log('发布页不可用：' + page.url);
    }
  }
  if (found.length) {
    host.storage.set(MIRRORS_KEY, found);
    host.log('更新备用域名 ' + found.length + ' 个：' + found.join(', '));
    return found;
  }
  const prior = host.storage.get(MIRRORS_KEY);
  return Array.isArray(prior) ? prior : [];
}

/** 依次尝试各入口；全部失败时重新读发布页，再试一轮。 */
async function fetchPage(path) {
  let lastErr = null;
  const tried = {};
  async function tryHosts(list, timeout) {
    for (let i = 0; i < list.length; i++) {
      const base = list[i];
      if (tried[base]) continue;
      tried[base] = 1;
      try {
        const r = await requestPage(base, path, timeout);
        host.storage.set(HOST_KEY, base);
        return r;
      } catch (e) {
        if (e && e.code === 'E_NOT_FOUND') throw e;
        lastErr = e;
        host.log('入口不可用：' + base + ' ' + (e && e.code ? e.code : ''));
      }
    }
    return null;
  }
  const hasStored = !!clean(host.storage.get(HOST_KEY));
  let r = await tryHosts(candidateHosts(), hasStored ? 8000 : 6000);
  if (!r) r = await tryHosts(await discoverHosts(), 12000);
  if (r) return r;
  throw lastErr || host.error('E_NETWORK', '黄瓜短剧 AI 站所有入口都不可用');
}

function docOf(res) {
  return host.html.parse(res.body, res.url);
}

function hasNext(body) {
  const html = String(body || '');
  // 兼容 rel=next、分页 next 按钮及站点输出的页码链接。
  return /<link\b[^>]*\brel=["']next["']/i.test(html)
    || /<a\b(?=[^>]*\brel=["']next["'])[^>]*>/i.test(html)
    || /<a\b(?=[^>]*\bclass=["'][^"']*(?:next|下一页)[^"']*["'])[^>]*>/i.test(html)
    || /<a\b[^>]*\bhref=["'][^"']*(?:\/page\/2\/?|[?&]page=2)[^"']*["'][^>]*>/i.test(html)
    || /<a\b[^>]*>\s*(?:下一页|下页|Next\s*»|»|›)\s*<\/a>/i.test(html);
}

/** 解析剧集卡片（首页精选/最新、列表页、搜索结果）。 */
function parseDramaCards(doc, selector, base) {
  const items = [];
  const seen = {};
  const cards = doc.select(selector);
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    const a = card.selectFirst('a.hg-drama-card__cover-link') || card.selectFirst('a[href*="/video/"]');
    if (!a) continue;
    const m = /\/video\/(\d+)/.exec(attrOf(a, 'href'));
    if (!m || seen[m[1]]) continue;
    const img = a.selectFirst('img') || card.selectFirst('img');
    const title = clean(attrOf(img, 'alt') || textOf(card.selectFirst('.hg-drama-card__title')) || textOf(card.selectFirst('h3')));
    if (!title) continue;
    seen[m[1]] = 1;
    const item = { id: m[1], title: title, orientation: 'portrait' };
    applyCover(item, img, base);
    const remarks = remarksOf(card.selectFirst('.hg-drama-card__episode'));
    if (remarks) item.remarks = remarks;
    items.push(item);
  }
  return items;
}

/** 解析首页「分类推荐」里的紧凑条目。 */
function parseCategoryTiles(doc, selector, base) {
  const items = [];
  const seen = {};
  const nodes = doc.select(selector);
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    const m = /\/video\/(\d+)/.exec(attrOf(a, 'href'));
    if (!m || seen[m[1]]) continue;
    const img = a.selectFirst('img');
    const title = clean(attrOf(img, 'alt') || textOf(a.selectFirst('.hg-category-item__title')));
    if (!title) continue;
    seen[m[1]] = 1;
    const item = { id: m[1], title: title, orientation: 'portrait' };
    applyCover(item, img, base);
    items.push(item);
  }
  return items;
}

/** 兼容新 id（tag-dushi）、旧缓存（tag:dushi / tag_dushi）和误传的中文分类名。 */
function normalizeCategoryId(id) {
  let key = clean(id);
  if (!key) return '';
  try { key = clean(decodeURIComponent(key)); } catch (e) {}
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].id === key || CATEGORIES[i].name === key) return CATEGORIES[i].id;
  }
  const legacy = /^tag[:%3A_-]+([a-z0-9-]+)$/i.exec(key);
  if (legacy) return 'tag-' + legacy[1].toLowerCase();
  return key;
}

function categoryPath(id, page) {
  const key = normalizeCategoryId(id);
  const suffix = page > 1 ? String(page) + '/' : '';
  // 宿主若传入「全部」，默认进入黄瓜 AI 短剧的都市热门标签完整列表。
  if (key === 'all' || key === '全部') return page > 1 ? '/tag/dushi/page/' + page + '/' : '/tag/dushi/';
  if (key === 'newest') return page > 1 ? '/newest/' + page + '/' : '/newest';
  if (key === 'yuanchuang') return '/ai-yuanchuang/' + suffix;
  if (key === 'duanju') return '/ai-duanju/' + suffix;
  if (key === 'manju') return '/ai-manju/' + suffix;
  if (key.indexOf('tag-') === 0) {
    const slug = key.slice(4);
    if (!/^[a-z0-9-]+$/.test(slug)) return '';
    return page > 1 ? '/tag/' + slug + '/page/' + page + '/' : '/tag/' + slug + '/';
  }
  return '';
}

function searchPath(keyword, page) {
  const q = encodeURIComponent(keyword);
  return page > 1 ? '/search/video/' + q + '/' + page + '/' : '/search/?q=' + q;
}

function initialData(body) {
  const m = /<script[^>]*id=["']videoInitialData["'][^>]*>([\s\S]*?)<\/script>/i.exec(body || '');
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch (e) {
    return null;
  }
}

function episodeTotal(data, body) {
  let total = 0;
  function consider(key) {
    const n = parseInt(key, 10);
    if (n > total) total = n;
  }
  if (data && data.trackingEpisodes) for (const k in data.trackingEpisodes) consider(k);
  if (data && data.epPlaySrcs) for (const k in data.epPlaySrcs) consider(k);
  if (!total) {
    const m = /data-track-total-episode=["'](\d+)["']/i.exec(body || '');
    if (m) total = parseInt(m[1], 10) || 0;
  }
  if (!total && data) total = parseInt(data.total, 10) || 0;
  return Math.max(1, Math.min(9999, total));
}

/** 详情页「上线日期 / 出品 / 更新状态 / 播放次数 / 单集片长 / 题材类型」信息条。 */
function parseFacts(doc) {
  const out = [];
  const nodes = doc.select('.hg-web-play__fact');
  for (let i = 0; i < nodes.length && out.length < 8; i++) {
    const label = textOf(nodes[i].selectFirst('b'));
    // 出品一栏的 span 里还带着「+关注」按钮文案，去掉。
    const value = textOf(nodes[i].selectFirst('span')).replace(/\s*\+?\s*关注\s*$/, '').trim();
    if (!label || !value) continue;
    out.push({ label: label, value: value });
  }
  return out;
}

function epochOf(text) {
  const m = /(\d{4})-(\d{2})-(\d{2})/.exec(text || '');
  if (!m) return 0;
  return Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 1000);
}

/** 把信息条压成 3 行放在简介开头（App 详情页直接展示 desc，不需要改主程序）。 */
function withFacts(facts, desc) {
  if (!facts.length) return desc;
  const parts = [];
  for (let i = 0; i < facts.length && parts.length < 6; i++) parts.push(facts[i].label + '：' + facts[i].value);
  const lines = [];
  for (let i = 0; i < parts.length; i += 2) lines.push(parts.slice(i, i + 2).join(' ｜ '));
  return lines.join('\n') + (desc ? '\n\n' + desc : '');
}

export default {
  async home() {
    const res = await fetchPage('/');
    const doc = docOf(res);
    let items = parseDramaCards(doc, 'section.hg-section--featured div.hg-drama-card, section.hg-section--newest div.hg-drama-card', res.base);
    if (!items.length) items = parseCategoryTiles(doc, 'section.hg-section--categories a.hg-category-item', res.base);

    // The homepage markup can change independently of the catalogue page.
    // Fall back to the verified newest channel so the host still receives
    // real playable drama IDs and covers for the TOP5 carousel.
    if (items.length < 5) {
      try {
        const latest = await fetchPage('/newest');
        const latestDoc = docOf(latest);
        let fallback = parseDramaCards(latestDoc, 'section.hg-list-page div.hg-card-grid.is-active div.hg-drama-card', latest.base);
        if (!fallback.length) fallback = parseDramaCards(latestDoc, 'section.hg-list-page div.hg-card-grid div.hg-drama-card', latest.base);
        if (!fallback.length) fallback = parseDramaCards(latestDoc, 'div.hg-drama-card', latest.base);
        const seen = {};
        for (const item of items) seen[item.id] = true;
        for (const item of fallback) {
          if (!seen[item.id]) { items.push(item); seen[item.id] = true; }
          if (items.length >= 5) break;
        }
      } catch (e) {
        host.log('首页精选回退最新频道失败：' + (e && e.message ? e.message : e));
      }
    }
    return { categories: CATEGORIES, items: items.slice(0, 5) };
  },

  async category({ id, page }) {
    const p = Math.max(1, Number(page) || 1);
    const path = categoryPath(id, p);
    if (!path) {
      host.log('未知分类 id：' + clean(id));
      return { items: [], page: p, hasMore: false };
    }
    const res = await fetchPage(path);
    const doc = docOf(res);
    // 频道页有多个隐藏的 tab 网格，只取当前激活的那一个。
    let items = parseDramaCards(doc, 'section.hg-list-page div.hg-card-grid.is-active div.hg-drama-card', res.base);
    if (!items.length) items = parseDramaCards(doc, 'section.hg-list-page div.hg-card-grid div.hg-drama-card', res.base);
    // /newest 的列表容器可能与标签频道不同；前两级选择器未命中时，
    // 回退到站点通用卡片节点，避免请求成功但因外层容器变化而返回空列表。
    if (!items.length) items = parseDramaCards(doc, 'div.hg-drama-card', res.base);
    if (!items.length) host.log('分类列表解析为空：id=' + clean(id) + ' path=' + path + ' page=' + p);
    return { items: items, page: p, hasMore: items.length > 0 && hasNext(res.body) };
  },

  async search({ keyword, page }) {
    const q = clean(keyword);
    const p = Math.max(1, Number(page) || 1);
    if (!q) return { items: [], page: p, hasMore: false };
    const res = await fetchPage(searchPath(q, p));
    const doc = docOf(res);
    // 只取搜索结果区，排除页面顶部的搜索联想和底部「猜你喜欢」。
    const items = parseDramaCards(doc, 'div.hg-search-results div.hg-drama-card', res.base);
    return { items: items, page: p, hasMore: items.length > 0 && hasNext(res.body) };
  },

  async detail({ id }) {
    const vid = clean(id);
    if (!/^\d+$/.test(vid)) throw host.error('E_NOT_FOUND', '无效的剧集 id');
    const res = await fetchPage('/video/' + vid + '/');
    const data = initialData(res.body);
    if (!data) throw host.error('E_PARSE', '详情页数据解析失败，站点结构可能已更新');
    const total = episodeTotal(data, res.body);
    const episodes = [];
    for (let n = 1; n <= total; n++) episodes.push({ id: vid + ':' + n, name: '第' + n + '集' });
    const tags = [];
    if (Array.isArray(data.tags)) {
      for (let i = 0; i < data.tags.length; i++) {
        const t = clean(data.tags[i]);
        if (t) tags.push(t);
      }
    }
    const doc = docOf(res);
    const facts = parseFacts(doc);
    let onlineTime = 0;
    for (let i = 0; i < facts.length; i++) {
      if (facts[i].label === '上线日期') onlineTime = epochOf(facts[i].value);
    }
    // 详情页海报同样是懒加载的 data-src，缺失时才退回分享封面接口。
    const detail = {
      title: clean(data.title) || ('短剧 ' + vid),
      desc: withFacts(facts, clean(data.description)),
      tags: tags,
      onlineTime: onlineTime,
      facts: facts,
      lines: [{ name: '默认线路', episodes: episodes }]
    };
    applyCover(detail, doc.selectFirst('.hg-web-play__poster img'), res.base, vid);
    return detail;
  },

  async play({ episodeId }) {
    const parts = clean(episodeId).split(':');
    const vid = parts[0];
    const ep = Math.max(1, parseInt(parts[1], 10) || 1);
    if (!/^\d+$/.test(vid)) throw host.error('E_PARSE', '无效的剧集 id');
    // 先使用已缓存的有效入口直接解析播放地址；只有缓存入口全部失败时，
    // fetchPage() 才会读取地址发布页并更新备用域名，避免每次播放都等待发布页脚本/统计接口。
    const res = await fetchPage(ep === 1 ? '/video/' + vid + '/' : '/video/' + vid + '/ep-' + ep + '/');
    const data = initialData(res.body);
    let url = data ? absolute(data.videoSrc) : '';
    if (!url && data && data.epPlaySrcs) url = absolute(data.epPlaySrcs[String(ep)]);
    if (!url) throw host.error('E_PARSE', '没有解析到播放地址，站点结构可能已更新');
    return {
      streams: [{
        name: '高清',
        url: url,
        format: /\.m3u8(?:[?#]|$)/i.test(url) ? 'hls' : 'mp4',
        headers: { Referer: res.base + '/', 'User-Agent': USER_AGENT }
      }]
    };
  }
};
