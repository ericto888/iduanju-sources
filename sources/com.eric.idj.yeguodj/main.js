// 野果短剧 · iDuanJu idj1 短剧插件
// 站点使用 /drama/detail/<id>/ 详情页与 /drama/video/<id>/ 播放页。
// 主域名被拦时从入口门户 ygdj38.com 自学习最新线路域名（ECDH 握手取加密线路表），
// 学到的线路存 storage，下次启动直接用。
const DEFAULT_ORIGIN = 'https://yeguodj.com';
const PORTAL_ORIGIN = 'https://ygdj38.com';
let ORIGIN = DEFAULT_ORIGIN;
try {
  const savedOrigin = host.storage.get('origin');
  if (typeof savedOrigin === 'string' && /^https:\/\/[a-z0-9.-]+$/i.test(savedOrigin)) ORIGIN = savedOrigin;
} catch (_) {}
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1';
const CATEGORIES = [
  { id: 'rec-sweet-romance', name: '野果原创短剧' , group: '精选' },
  { id: 'rec-hot-drama', name: '热门精选短剧' , group: '精选' },
  { id: 'rec-urban-emotion', name: '都市情感剧场' , group: '精选' },
  { id: 'rec-rebirth-rise', name: '逆袭重生佳作' , group: '精选' },
  { id: 'rec-ancient-travel', name: '古装穿越精选' , group: '精选' },
  { id: 'rec-campus-youth', name: '校园青春故事' , group: '精选' },
  { id: 'rec-pmv-variety', name: 'PMV综艺合集' , group: '精选' }
];

function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
function absolute(v, base) {
  let s = clean(v).replace(/&amp;/g, '&').replace(/\\\//g, '/');
  if (!s) return '';
  if (s.indexOf('//') === 0) return 'https:' + s;
  if (/^https?:\/\//i.test(s)) return s;
  if (s.charAt(0) === '/') { const root = /^https?:\/\/[^/]+/i.exec(base || ORIGIN); return (root ? root[0] : ORIGIN) + s; }
  return '';
}
function responseContentType(res) {
  const headers = res && res.headers && typeof res.headers === 'object' ? res.headers : {};
  const keys = Object.keys(headers);
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === 'content-type') return clean(headers[keys[i]]).slice(0, 100);
  }
  return clean(res && (res.contentType || res.content_type)).slice(0, 100) || 'unknown';
}
function requestUrl(url, referer, attempt) {
  const retry = Number(attempt) || 0;
  const requestOrigin = ORIGIN;
  return host.http.request({
    url: url,
    headers: {
      'User-Agent': UA,
      'Referer': referer || ORIGIN + '/',
      'Accept-Language': 'zh-CN,zh;q=0.9'
    },
    timeout: 20000
  }).then(function (res) {
    if (!res || res.status < 200 || res.status >= 300) {
      throw host.error(res && res.status === 404 ? 'E_NOT_FOUND' : 'E_HTTP',
        '野果短剧请求失败：HTTP ' + (res ? res.status : 0));
    }
    return { body: String(res.body || ''), url: res.url || url, contentType: responseContentType(res) };
  }).catch(async function (err) {
    const message = clean(err && (err.message || err));
    const networkFailure = /无法连接服务器|网络错误|network|timeout|timed out|连接失败|网络连接已中断/i.test(message) ||
      (err && (err.code === 'E_NETWORK' || err.code === 'E_TIMEOUT'));
    if (!networkFailure || retry >= 2) throw err;
    if (url.indexOf(requestOrigin + '/') === 0 || url === requestOrigin) {
      // 站点域名连不上：先自学习新线路（并行请求共用一次发现），换域名重试。
      if (ORIGIN === requestOrigin) await ensureOriginDiscovery(requestOrigin);
      if (ORIGIN !== requestOrigin) {
        return requestUrl(ORIGIN + url.slice(requestOrigin.length), referer, retry + 1);
      }
      throw err;
    }
    if (retry < 1) return requestUrl(url, referer, retry + 1);
    throw err;
  });
}
// ---- 入口门户线路自学习 ----
// ygdj38.com 是加密中转门户：POST 自己的 ECDH P-256 公钥（SPKI），服务端回
// {publicKey, iv, ciphertext}，HKDF-SHA256(salt=iv, info='ygdj-transit-v1:<host>')
// 派生 AES-256-GCM 密钥（AAD 同 info）解密得 {lines, backup} 线路域名表。
// 宿主没有 ECDH 接口，P-256 用 BigInt Jacobian 坐标纯 JS 实现。
const P256 = {
  p: BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'),
  b: BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b'),
  gx: BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'),
  gy: BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'),
  n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551')
};
function p256Mod(v) { const r = v % P256.p; return r < 0n ? r + P256.p : r; }
function p256Inv(v) {
  let base = p256Mod(v), exp = P256.p - 2n, result = 1n;
  while (exp > 0n) {
    if (exp & 1n) result = p256Mod(result * base);
    base = p256Mod(base * base);
    exp >>= 1n;
  }
  return result;
}
// Jacobian 点 [X, Y, Z]，仿射 x=X/Z^2, y=Y/Z^3；Z=0 为无穷远点。曲线 a=-3。
function p256Double(pt) {
  const x = pt[0], y = pt[1], z = pt[2];
  if (z === 0n || y === 0n) return [0n, 1n, 0n];
  const yy = p256Mod(y * y);
  const s = p256Mod(4n * x * yy);
  const zz = p256Mod(z * z);
  const m = p256Mod(3n * (x - zz) * (x + zz));
  const nx = p256Mod(m * m - 2n * s);
  const ny = p256Mod(m * (s - nx) - 8n * yy * yy);
  const nz = p256Mod(2n * y * z);
  return [nx, ny, nz];
}
function p256Add(p1, p2) {
  if (p1[2] === 0n) return p2;
  if (p2[2] === 0n) return p1;
  const z1z1 = p256Mod(p1[2] * p1[2]);
  const z2z2 = p256Mod(p2[2] * p2[2]);
  const u1 = p256Mod(p1[0] * z2z2);
  const u2 = p256Mod(p2[0] * z1z1);
  const s1 = p256Mod(p1[1] * p2[2] * z2z2);
  const s2 = p256Mod(p2[1] * p1[2] * z1z1);
  if (u1 === u2) {
    if (s1 !== s2) return [0n, 1n, 0n];
    return p256Double(p1);
  }
  const h = p256Mod(u2 - u1);
  const r = p256Mod(s2 - s1);
  const hh = p256Mod(h * h);
  const hhh = p256Mod(h * hh);
  const nx = p256Mod(r * r - hhh - 2n * u1 * hh);
  const ny = p256Mod(r * (u1 * hh - nx) - s1 * hhh);
  const nz = p256Mod(h * p1[2] * p2[2]);
  return [nx, ny, nz];
}
function p256Mul(k, affine) {
  let result = [0n, 1n, 0n];
  let addend = [affine[0], affine[1], 1n];
  let scalar = k;
  while (scalar > 0n) {
    if (scalar & 1n) result = p256Add(result, addend);
    addend = p256Double(addend);
    scalar >>= 1n;
  }
  if (result[2] === 0n) return null;
  const zInv = p256Inv(result[2]);
  const zInv2 = p256Mod(zInv * zInv);
  return [p256Mod(result[0] * zInv2), p256Mod(result[1] * zInv2 * zInv)];
}
function hex64(v) { return v.toString(16).padStart(64, '0'); }

async function portalLines() {
  const priv = (BigInt('0x' + host.crypto.randomHex(32)) % (P256.n - 1n)) + 1n;
  const pub = p256Mul(priv, [P256.gx, P256.gy]);
  if (!pub) throw host.error('E_INTERNAL', 'ECDH 公钥生成失败');
  const spkiHex = '3059301306072a8648ce3d020106082a8648ce3d03010703420004' + hex64(pub[0]) + hex64(pub[1]);
  const res = await host.http.request({
    url: PORTAL_ORIGIN + '/',
    method: 'POST',
    headers: { 'User-Agent': UA, 'Content-Type': 'application/octet-stream' },
    body: host.codec.convert(spkiHex, 'hex', 'base64'),
    bodyType: 'base64',
    timeout: 15000,
    cloudflare: 'off'
  });
  if (!res || res.status < 200 || res.status >= 300) {
    throw host.error('E_HTTP', '野果入口门户请求失败：HTTP ' + (res ? res.status : 0));
  }
  const packet = JSON.parse(String(res.body || ''));
  if (!packet || packet.v !== 1 || !packet.publicKey || !packet.iv || !packet.ciphertext) {
    throw host.error('E_PARSE', '野果入口门户响应格式无效');
  }
  const peerHex = host.codec.convert(String(packet.publicKey), 'base64', 'hex');
  const pointHex = peerHex.slice(-130);
  if (pointHex.slice(0, 2) !== '04') throw host.error('E_PARSE', '野果入口门户公钥格式无效');
  const peer = [BigInt('0x' + pointHex.slice(2, 66)), BigInt('0x' + pointHex.slice(66, 130))];
  const shared = p256Mul(priv, peer);
  if (!shared) throw host.error('E_INTERNAL', 'ECDH 密钥协商失败');
  const ivHex = host.codec.convert(String(packet.iv), 'base64', 'hex');
  const context = 'ygdj-transit-v1:' + PORTAL_ORIGIN.replace(/^https:\/\//, '');
  const prk = host.crypto.hmac('sha256', ivHex, hex64(shared[0]),
    { keyEncoding: 'hex', in: 'hex', out: 'hex' });
  const infoHex = host.codec.convert(context, 'utf8', 'hex');
  const keyHex = host.crypto.hmac('sha256', prk, infoHex + '01',
    { keyEncoding: 'hex', in: 'hex', out: 'hex' });
  const plain = host.crypto.aes({
    op: 'decrypt', mode: 'gcm',
    key: keyHex, keyEncoding: 'hex',
    iv: ivHex, ivEncoding: 'hex',
    aad: context, aadEncoding: 'utf8',
    data: String(packet.ciphertext), in: 'base64', out: 'utf8'
  });
  const payload = JSON.parse(String(plain || ''));
  const lines = (Array.isArray(payload.lines) ? payload.lines : [])
    .concat(Array.isArray(payload.backup) ? payload.backup : [])
    .map(function (u) { return clean(u).replace(/\/+$/, ''); })
    .filter(function (u) { return /^https:\/\/[a-z0-9.-]+$/i.test(u); });
  if (!lines.length) throw host.error('E_PARSE', '野果入口门户未返回可用线路');
  return lines;
}

let originDiscovery = null;
function ensureOriginDiscovery(failedOrigin) {
  if (!originDiscovery) {
    originDiscovery = discoverOrigin(failedOrigin).catch(function () { return false; })
      .then(function (ok) { originDiscovery = null; return ok; });
  }
  return originDiscovery;
}
async function discoverOrigin(failedOrigin) {
  let candidates = [];
  try { candidates = await portalLines(); } catch (_) {}
  if (failedOrigin !== DEFAULT_ORIGIN) candidates.push(DEFAULT_ORIGIN);
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    if (!candidate || candidate === failedOrigin || candidate === ORIGIN) continue;
    try {
      const res = await host.http.request({
        url: candidate + '/',
        headers: { 'User-Agent': UA, 'Referer': candidate + '/', 'Accept-Language': 'zh-CN,zh;q=0.9' },
        timeout: 8000,
        cloudflare: 'off'
      });
      const body = String((res && res.body) || '');
      if (res && res.status >= 200 && res.status < 300 && (body.indexOf('野果') >= 0 || body.indexOf('_nuxt') >= 0)) {
        ORIGIN = candidate;
        yeguoAccessCache = null;
        try { host.storage.set('origin', candidate); } catch (_) {}
        try { host.log('[野果] 站点域名已切换到 ' + candidate); } catch (_) {}
        return true;
      }
    } catch (_) {}
  }
  return false;
}
function parseDoc(body, url) { return host.html.parse(body, url); }
function text(node) { return node ? clean(node.text()) : ''; }
function attr(node, key) { return node ? clean(node.attr(key)) : ''; }

// 诊断只记录计数、域名和布尔状态，不记录完整图片 URL、查询参数或 payload 正文。
function coverDiag(message) {
  try { host.log('[封面诊断] ' + clean(message).slice(0, 420)); } catch (_) {}
}
function coverHost(url) {
  const m = /^https?:\/\/([^/?#]+)/i.exec(String(url || ''));
  return m ? m[1].toLowerCase() : 'none';
}

function imageCandidateFromNode(node, base) {
  if (!node) return '';
  const keys = ['data-src', 'data-original', 'data-lazy-src', 'data-original-src',
    'data-url', 'data-image', 'data-echo', 'data-lazy', 'src'];
  for (let i = 0; i < keys.length; i++) {
    const value = attr(node, keys[i]);
    const cover = yeguoCover(value, base);
    if (cover) return cover;
  }
  const srcset = attr(node, 'data-srcset') || attr(node, 'srcset');
  if (srcset) {
    const candidates = srcset.split(',');
    for (let i = 0; i < candidates.length; i++) {
      const cover = yeguoCover(candidates[i].trim().split(/\s+/)[0], base);
      if (cover) return cover;
    }
  }
  const style = attr(node, 'style');
  const css = /url\(\s*['"]?([^'")]+)['"]?\s*\)/i.exec(style);
  return css ? yeguoCover(css[1], base) : '';
}
function pageItems(body, base) {
  const doc = parseDoc(body, base);
  const links = doc.select('a[href*="/drama/detail/"]');
  const out = [], seen = {};
  for (let i = 0; i < links.length; i++) {
    const a = links[i];
    const href = attr(a, 'href');
    const m = /\/drama\/detail\/(\d+)\/?/.exec(href);
    if (!m || seen[m[1]]) continue;
    const img = a.selectFirst('img');
    const source = a.selectFirst('picture source') || a.selectFirst('source');
    const lazyNode = a.selectFirst('[data-lazy-src]') || a.selectFirst('[data-src]') ||
      a.selectFirst('[data-original]') || a.selectFirst('[style*="background"]');
    const title = clean(attr(img, 'alt') || attr(a, 'title') || text(a));
    if (!title) continue;
    seen[m[1]] = true;
    const cover = imageCandidateFromNode(img, base) || imageCandidateFromNode(source, base) ||
      imageCandidateFromNode(lazyNode, base) || imageCandidateFromNode(a, base);
    const item = { id: m[1], title: title };
    setCover(item, cover);
    out.push(item);
  }
  let htmlCoverCount = 0;
  for (let i = 0; i < out.length; i++) if (out[i].cover) htmlCoverCount++;
  coverDiag('HTML解析 items=' + out.length + '，已有候选封面=' + htmlCoverCount);
  return out;
}
// 列表页的封面不在 HTML 里（img 只有懒加载占位图），真实封面在 Nuxt 的
// _payload.json 中，通过 devalue 的索引表引用。这里解析出 video_id -> cover。
function payloadRef(table, value) {
  let v = value;
  for (let i = 0; i < 6; i++) {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= table.length) break;
    v = table[v];
  }
  return v;
}
function coverMapFromPayload(text) {
  const body = String(text || '').trim();
  if (!body || body.charAt(0) !== '[') { coverDiag('payload格式异常：不是JSON数组，长度=' + body.length); return {}; }
  let table;
  try { table = JSON.parse(body); } catch (_) { coverDiag('payload JSON解析失败，长度=' + body.length); return {}; }
  if (!Array.isArray(table) || table.length > 200000) { coverDiag('payload数组无效或超限，类型=' + (Array.isArray(table) ? 'array' : typeof table) + '，长度=' + (table && table.length || 0)); return {}; }
  const map = {};
  const metadata = {};
  for (let i = 0; i < table.length; i++) {
    const row = table[i];
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue;
    const id = payloadRef(table, row.video_id);
    if (!(typeof id === 'number' || /^\d+$/.test(String(id == null ? '' : id)))) continue;
    const key = String(id);
    const cover = yeguoCover(payloadRef(table, row.cover), ORIGIN);
    if (cover) map[key] = cover;

    // Nuxt payload 中的剧集列表对象同时包含集数和连载状态。
    // devalue 中的数字原值就是数字，不能当作 table 索引再次解引用。
    const countValue = row.episode_count != null ? row.episode_count :
      row.episodes != null ? row.episodes : row.total_serial;
    const count = Number(countValue);
    const statusValue = row.serialize_status;
    const status = String(statusValue == null ? '' : statusValue);
    if (Number.isFinite(count) && count > 0) {
      metadata[key] = { count: Math.floor(count), status: status };
    }
  }
  map.__episodeMetadata = metadata;
  coverDiag('payload解析成功：table=' + table.length + '，有效封面映射=' + Object.keys(map).filter(function (k) { return k !== '__episodeMetadata'; }).length + '，集数映射=' + Object.keys(metadata).length);
  return map;
}
function payloadUrlFromPage(body, base) {
  const m = /href=["']([^"']*_payload\.json[^"']*)["']/i.exec(String(body || ''));
  if (m) return absolute(m[1], base);
  const cleanBase = String(base || ORIGIN).split('?')[0];
  return cleanBase.replace(/\/?$/, '/') + '_payload.json';
}
async function fetchCoverMap(body, base) {
  const payloadUrl = payloadUrlFromPage(body, base);
  coverDiag('请求payload：host=' + coverHost(payloadUrl));
  try {
    const res = await requestUrl(payloadUrl, base);
    coverDiag('payload HTTP成功：status=2xx，scheme=' + (/^https:/i.test(res.url || payloadUrl) ? 'https' : 'http') + '，host=' + coverHost(res.url || payloadUrl) + '，contentType=' + (res.contentType || 'unknown') + '，bodyLength=' + res.body.length);
    return coverMapFromPayload(res.body);
  } catch (err) {
    const msg = clean(err && (err.message || err)).replace(/https?:\/\/[^\s]+/g, '[url]').slice(0, 120);
    coverDiag('payload请求失败：' + (msg || 'unknown error'));
    return {};
  }
}
// _payload.json 保存的是站点正式剧集封面；列表 HTML 中的 img.src
// 可能只是横版/低清懒加载占位图，因此只要 payload 有对应封面就应覆盖 HTML 候选图。
function applyCovers(items, map, base) {
  let matched = 0, biacea = 0, aesHosts = 0, transformed = 0;
  const hosts = {}, samples = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!map || !map[item.id]) continue;
    const cover = yeguoCover(map[item.id], base || ORIGIN);
    if (!cover) continue;
    setCover(item, cover);
    matched++;
    const h = coverHost(cover); hosts[h] = true;
    if (samples.length < 5) {
      const scheme = /^https:/i.test(cover) ? 'https' : (/^http:/i.test(cover) ? 'http' : 'other');
      const path = /^https?:\/\/[^/]+(\/[^?#]*)?/i.exec(cover);
      const ext = path && /\.([a-z0-9]{2,5})$/i.exec(path[1] || '');
      samples.push('id=' + item.id + ':' + scheme + '://' + h + ',ext=' + (ext ? ext[1].toLowerCase() : 'none') +
        ',aes=' + !!(item.coverTransform && item.coverTransform.type === 'aes'));
    }
    if (isBiaceaCover(cover)) biacea++;
    if (isAESCover(cover)) { aesHosts++; if (item.coverTransform && item.coverTransform.type === 'aes') transformed++; }
  }
  coverDiag('封面匹配：items=' + items.length + '，payloadMap=' + Object.keys(map || {}).filter(function (k) { return k !== '__episodeMetadata'; }).length + '，matched=' + matched + '，biacea=' + biacea + '，AES域名=' + aesHosts + '，AESTransform=' + transformed + '，hosts=' + Object.keys(hosts).slice(0, 4).join(',') + '；样本=' + (samples.join('|') || 'none'));
}
function applyEpisodeMetadata(items, map) {
  const metadata = map && map.__episodeMetadata ? map.__episodeMetadata : {};
  let matched = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i], meta = metadata[item.id];
    if (!meta || !(meta.count > 0)) continue;
    // 野果 serialize_status：1 连载中，2 已完结。
    item.remarks = meta.status === '2'
      ? '全' + meta.count + '集'
      : '更新至' + meta.count + '集';
    matched++;
  }
  coverDiag('集数备注匹配：items=' + items.length + '，matched=' + matched);
}
function hasNext(body, page) {  const html = String(body || '');
  if (/rel=["']next["']|下一页|下页|Next/i.test(html)) return true;
  return new RegExp('/page/' + (page + 1) + '/').test(html);
}
function categoryPath(id, page) {
  let key = clean(id);
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (key === CATEGORIES[i].name) key = CATEGORIES[i].id;
  }
  if (!/^[a-z0-9-]+$/.test(key)) return '';
  return '/drama/' + key + (page > 1 ? '/page/' + page + '/' : '/');
}
function episodeIdFromHref(href) {
  const m = /\/drama\/video\/(\d+)\/?/.exec(String(href || ''));
  return m ? m[1] : '';
}
function mediaFromHtml(html) {
  const source = String(html || '').replace(/\\\//g, '/').replace(/&amp;/g, '&');
  const patterns = [
    /<source[^>]+src=["']([^"']+)["']/ig,
    /<video[^>]+src=["']([^"']+)["']/ig,
    /(?:url|src|play_url|playUrl|video_url|videoUrl)\s*[:=]\s*["'](https?:\/\/[^"'\s]+)["']/ig
  ];
  for (let p = 0; p < patterns.length; p++) {
    let m;
    while ((m = patterns[p].exec(source)) !== null) {
      const u = absolute(m[1], ORIGIN);
      if (/\.(m3u8|mp4)(?:[?#]|$)/i.test(u)) return u;
    }
  }
  const direct = /https?:\/\/[^"'\s<>]+\.(?:m3u8|mp4)(?:\?[^"'\s<>]*)?/i.exec(source);
  return direct ? direct[0].replace(/&amp;/g, '&') : '';
}
function iframeFromHtml(html, base) {
  const m = /<iframe[^>]+src=["']([^"']+)["']/i.exec(String(html || ''));
  return m ? absolute(m[1], base) : '';
}
function titleFromDoc(doc, fallback) {
  return text(doc.selectFirst('h1')) || text(doc.selectFirst('.entry-title')) ||
    text(doc.selectFirst('.video-title')) || clean(fallback);
}


// 野果新版 API：详情/分集/播放均使用站点官方接口，避免 HTML 页面只暴露首集。
let yeguoAccessCache = null;
const YEGUO_CONFIG_TTL = 45 * 60 * 1000;

function apiUrl(base, path) { return base.replace(/\/+$/, '') + path; }
function apiPublicBytes(value) {
  const s = clean(value);
  if (s.indexOf('_') < 0) return { value: s, encoding: 'utf8' };
  const bytes = s.split('_').map(function (n) { return Number(n); });
  if (!bytes.length || bytes.some(function (n) { return !Number.isInteger(n) || n < 0 || n > 255; })) return null;
  return { value: bytes.map(function (n) { return String.fromCharCode(n); }).join(''), encoding: 'latin1' };
}
function yeguoApiBaseFromScript(script, origin) {
  const calls = /baseURL:([a-zA-Z_$][a-zA-Z0-9_$]*)\([a-zA-Z_$]?[a-zA-Z0-9_$]*\)/g;
  let call;
  while ((call = calls.exec(script)) !== null) {
    const name = call[1];
    const literal = new RegExp('(?:^|[^a-zA-Z0-9_$.])' + name + '=\\(\\)=>["\x60](https?://[^"\x60\\s]{1,512})["\x60]');
    const found = literal.exec(script);
    if (found) return found[1].replace(/\/+$/, '');
    const same = new RegExp('(?:^|[^a-zA-Z0-9_$.])' + name + '=\\([^()]{0,40}\\)=>\\{[\\s\\S]{0,400}?origin:([a-zA-Z_$][a-zA-Z0-9_$]*)[\\s\\S]{0,400}?\\x60\\$\\{([a-zA-Z_$][a-zA-Z0-9_$]*)\\}/api\\.php\\x60');
    const sm = same.exec(script);
    if (sm && sm[1] === sm[2]) return origin.replace(/\/+$/, '') + '/api.php';
  }
  return '';
}
function yeguoApiBaseFromNuxt(html) {
  const m = /<script[^>]+id=["']__NUXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i.exec(html);
  if (!m) return '';
  try {
    const table = JSON.parse(m[1]);
    if (!Array.isArray(table) || table.length > 100000) return '';
    for (let i = 0; i < table.length; i++) {
      const row = table[i];
      if (!row || typeof row !== 'object' || row.apiBaseURL == null) continue;
      const ref = Number(row.apiBaseURL);
      if (Number.isInteger(ref) && ref >= 0 && ref < table.length && typeof table[ref] === 'string') {
        return table[ref].replace(/\/+$/, '');
      }
    }
  } catch (_) {}
  return '';
}
function yeguoPublicConfig(script) {
  const fields = {};
  const re = /\b(version|mode|padding|key|iv|sign_key)\s*:\s*(?:[a-zA-Z_$][a-zA-Z0-9_$]*\(\s*)?["'\x60]([^"'\x60\\\r\n]{1,512})["'\x60]/g;
  let m;
  while ((m = re.exec(script)) !== null) fields[m[1]] = m[2];
  if (fields.version !== 'v0' || fields.mode !== 'CBC' || fields.padding !== 'Pkcs7') return null;
  const key = apiPublicBytes(fields.key), iv = apiPublicBytes(fields.iv), sign = apiPublicBytes(fields.sign_key);
  if (!key || !iv || !sign) return null;
  const keyLength = key.encoding === 'latin1' ? key.value.length : key.value.length;
  if (![16, 24, 32].includes(keyLength) || iv.value.length !== 16 || !sign.value.length || sign.value.length > 128) return null;
  return { key: key, iv: iv, signKey: sign };
}
async function discoverYeguoAccess() {
  if (yeguoAccessCache && Date.now() - yeguoAccessCache.loadedAt < YEGUO_CONFIG_TTL) return yeguoAccessCache;
  const home = await requestUrl(ORIGIN + '/');
  const origin = ORIGIN;
  let apiBase = yeguoApiBaseFromNuxt(home.body);
  const doc = parseDoc(home.body, home.url);
  const moduleTags = doc.select('script[type="module"]');
  let entry = '';
  for (let i = 0; i < moduleTags.length; i++) {
    const candidate = absolute(attr(moduleTags[i], 'src'), home.url);
    if (candidate && candidate.indexOf(origin + '/') === 0 && /\/_nuxt\/.*\.js(?:\?|$)/.test(candidate)) {
      entry = candidate; break;
    }
  }
  if (!entry) throw host.error('E_PARSE', '野果首页未找到接口配置脚本');
  const entryRes = await requestUrl(entry, home.url);
  if (!apiBase) apiBase = yeguoApiBaseFromScript(entryRes.body, origin);
  let config = yeguoPublicConfig(entryRes.body);
  const priorityImports = [], fallbackImports = [];
  const addImport = function (reference, priority) {
    const ref = clean(reference);
    if (!ref || !/\.m?js(?:[?#]|$)/i.test(ref)) return;
    let u = '';
    if (/^https?:\/\//i.test(ref)) {
      u = ref;
    } else if (ref.indexOf('//') === 0) {
      u = 'https:' + ref;
    } else if (ref.charAt(0) === '/') {
      u = origin + ref;
    } else {
      // Resolve relative chunks against the entry module directory. Do not
      // depend on a host URL helper's treatment of minified relative imports.
      const basePath = entry.slice(origin.length);
      const dir = basePath.slice(0, basePath.lastIndexOf('/') + 1);
      const parts = (dir + ref.split(/[?#]/)[0]).split('/');
      const normalized = [];
      for (let p = 0; p < parts.length; p++) {
        if (!parts[p] || parts[p] === '.') continue;
        if (parts[p] === '..') normalized.pop();
        else normalized.push(parts[p]);
      }
      u = origin + '/' + normalized.join('/');
      const suffix = /([?#].*)$/.exec(ref);
      if (suffix) u += suffix[1];
    }
    if (u.indexOf(origin + '/_nuxt/') !== 0 || !/\.m?js(?:[?#]|$)/i.test(u)) return;
    if (u === entry || priorityImports.indexOf(u) >= 0 || fallbackImports.indexOf(u) >= 0) return;
    (priority ? priorityImports : fallbackImports).push(u);
  };
  // Read modulepreload/preload references directly from the HTML as some
  // Nuxt builds keep the dependency graph outside the entry bundle.
  const preloadTags = doc.select('link[rel*="modulepreload"][href],link[rel="preload"][as="script"][href]');
  for (let i = 0; i < preloadTags.length; i++) {
    addImport(attr(preloadTags[i], 'href'), true);
  }
  // Match named imports (same ordering as the native GuoApp provider), bare
  // side-effect imports, default imports, and dynamic import() chunks.
  const namedImportRe = /import\s*\{([^{};]{1,2400})\}\s*from\s*["'\x60]([^"'\x60]+)["'\x60]/g;
  let im;
  while ((im = namedImportRe.exec(entryRes.body)) !== null) {
    addImport(im[2], im[1].indexOf(',') >= 0);
  }
  const importPathRe = /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["'\x60]([^"'\x60]+\.m?js(?:[?#][^"'\x60]*)?)["'\x60]\s*\)?/g;
  while ((im = importPathRe.exec(entryRes.body)) !== null) addImport(im[1], false);
  // Nuxt/Vite preload maps may store chunk paths as plain string literals.
  const chunkRe = /["'\x60]((?:\.\.?\/|\/_nuxt\/)[^"'\x60]+\.m?js(?:[?#][^"'\x60]*)?)["'\x60]/g;
  while ((im = chunkRe.exec(entryRes.body)) !== null) addImport(im[1], false);
  const orderedImports = priorityImports.concat(fallbackImports);
  let scannedModules = 0;
  for (let i = 0; i < orderedImports.length && i < 40 && (!config || !apiBase); i++) {
    try {
      const chunk = await requestUrl(orderedImports[i], home.url);
      scannedModules++;
      if (!apiBase) apiBase = yeguoApiBaseFromScript(chunk.body, origin);
      if (!config) config = yeguoPublicConfig(chunk.body);
    } catch (_) {}
  }
  if (!config) throw host.error('E_PARSE', '野果接口加密配置未找到（入口依赖 ' + orderedImports.length + ' 个，已扫描 ' + scannedModules + ' 个），站点前端可能已更新');
  if (!apiBase) apiBase = origin + '/api.php';
  if (!/^https:\/\/(?:[a-z0-9-]+\.)?(?:yeguodj\.com|ygdj38\.com|qzbidsdw\.cc|fdeizvfw\.cc)(?::443)?(?:\/|$)/i.test(apiBase)) throw host.error('E_PERMISSION', '野果接口地址不在已授权站点内');
  const access = {
    base: apiBase, site: origin, key: config.key, iv: config.iv, signKey: config.signKey,
    identifier: host.crypto.randomHex(16), loadedAt: Date.now()
  };
  yeguoAccessCache = access;
  return access;
}
async function yeguoDecodeResponse(body, access) {
  let envelope;
  try { envelope = JSON.parse(body); } catch (_) { throw host.error('E_PARSE', '野果接口返回的不是有效 JSON'); }
  if (!envelope || typeof envelope !== 'object') throw host.error('E_PARSE', '野果接口响应格式无效');
  if (envelope.sign) {
    const keys = Object.keys(envelope).filter(function (k) { return k !== 'sign' && k !== '_ver' && envelope[k] != null; }).sort();
    const pieces = [];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i], v = envelope[k];
      if (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') throw host.error('E_PARSE', '野果响应签名字段格式无效');
      pieces.push(k + '=' + (k === 'data' ? String(v).replace(/ /g, '+') : String(v)));
    }
    // Preserve the native Go implementation's byte concatenation: UTF-8 envelope
    // fields followed by the sign key in its declared encoding.
    const prefixBytes = host.codec.convert(pieces.join('&'), 'utf8', 'latin1');
    const signKeyBytes = host.codec.convert(access.signKey.value, access.signKey.encoding, 'latin1');
    const digest = host.crypto.sha256(prefixBytes + signKeyBytes, { in: 'latin1', out: 'hex' });
    const expected = host.crypto.md5(digest, { in: 'utf8', out: 'hex' });
    if (expected.toLowerCase() !== String(envelope.sign).toLowerCase()) throw host.error('E_PARSE', '野果接口响应签名校验失败');
  }
  if (typeof envelope.data === 'string') {
    const plain = host.crypto.aes({
      op: 'decrypt', mode: 'cbc', key: access.key.value, keyEncoding: access.key.encoding,
      iv: access.iv.value, ivEncoding: access.iv.encoding, data: envelope.data.replace(/ /g, '+'),
      in: 'base64', out: 'utf8', padding: 'pkcs7'
    });
    try { envelope = JSON.parse(plain); } catch (_) { throw host.error('E_PARSE', '野果接口数据解密失败'); }
  }
  return envelope;
}
async function yeguoApiCall(path, params, method) {
  const access = await discoverYeguoAccess();
  const values = Object.assign({
    bundleId: 'com.pwa.mater', version: '1.3.2', oauth_type: 'web',
    language: 'zh', via: 'pwa', oauth_id: access.identifier,
    trace_id: access.identifier, token: ''
  }, params || {});
  const headers = {
    'User-Agent': UA, 'Accept': 'application/json, text/plain, */*',
    'Origin': access.site, 'Referer': access.site + '/'
  };
  let url = apiUrl(access.base, path), options = { url: url, method: method || 'POST', headers: headers, timeout: 30000 };
  if (options.method === 'GET') {
    const query = Object.keys(values).sort().map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(String(values[k]));
    }).join('&');
    options.url += '?' + query;
  } else {
    options.body = values; options.bodyType = 'form';
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
  }
  const res = await host.http.request(options);
  if (!res || res.status < 200 || res.status >= 300) throw host.error('E_HTTP', '野果接口请求失败：HTTP ' + (res ? res.status : 0));
  const payload = await yeguoDecodeResponse(String(res.body || ''), access);
  if (String(payload.status) !== '1') {
    if (String(payload.status) === '-1') throw host.error('E_PERMISSION', '野果当前内容需要站源授权');
    throw host.error('E_PARSE', clean(payload.msg) || '野果接口未完成请求');
  }
  if (!payload.data || typeof payload.data !== 'object') throw host.error('E_PARSE', '野果接口缺少 data 数据');
  return payload.data;
}
function yeguoCover(value, base, depth) {
  const level = Number(depth) || 0;
  if (level > 5 || value == null) return '';
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const found = yeguoCover(value[i], base, level + 1);
      if (found) return found;
    }
    return '';
  }
  if (typeof value === 'object') {
    const keys = ['url', 'contentUrl', 'thumbnailUrl', 'cover', 'image', 'src',
      'original', 'large', 'thumb', 'path'];
    for (let i = 0; i < keys.length; i++) {
      if (value[keys[i]] == null) continue;
      const found = yeguoCover(value[keys[i]], base, level + 1);
      if (found) return found;
    }
    return '';
  }
  let raw = clean(value).replace(/&amp;/gi, '&').replace(/\\\//g, '/');
  if (!raw || /^data:/i.test(raw) || /^blob:/i.test(raw)) return '';
  const css = /^url\(\s*['"]?(.+?)['"]?\s*\)$/i.exec(raw);
  if (css) raw = clean(css[1]);
  if (raw.indexOf(',') >= 0 && !/^https?:\/\//i.test(raw)) {
    raw = raw.split(',')[0].trim().split(/\s+/)[0];
  }
  if (raw.indexOf('//') === 0) raw = 'https:' + raw;
  if (!/^https?:\/\//i.test(raw)) {
    const b = String(base || ORIGIN).replace(/\/+$/, '');
    const root = /^(https?:\/\/[^/]+)/i.exec(b);
    if (!root) return '';
    if (raw.charAt(0) === '/') {
      raw = root[1] + raw;
    } else {
      const basePath = b.slice(root[1].length);
      const directory = basePath.slice(0, basePath.lastIndexOf('/') + 1);
      raw = root[1] + directory + raw;
    }
  }
  const match = /^(https?):\/\/([^/?#]+)([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(raw);
  if (!match || /[\s<>"]/i.test(match[2]) || match[2].indexOf('@') >= 0) return '';
  const parts = [];
  const path = match[3] || '/';
  path.split('/').forEach(function (part) {
    if (!part || part === '.') return;
    if (part === '..') parts.pop();
    else parts.push(part);
  });
  return match[1].toLowerCase() + '://' + match[2] + '/' + parts.join('/') +
    (match[4] || '') + (match[5] || '');
}
// 野果封面（pic.biacea.cn）整个响应体是 AES-128-CBC 密文。
// 必须与主程序 STV/Providers/Common/CoverImage.swift 的 CoverCrypto.aiAES 完全一致：
// 相同 key / IV、CBC、NoPadding（CCOptions(0)）。插件通过 coverTransform 交给
// iOS PluginMedia 与 Android PluginMedia 原生解密；两端均支持 padding: "none"。
// idj=drleao. 标记保留给旧版 Android 原生封面拦截路径，不能代替 coverTransform。
// 野果封面由主程序 PluginMedia 根据 coverTransform 原生解密。
// 保留站点返回的原始图片 URL，不再追加 idj=drleao. 查询参数；该旧标记
// 属于早期 Android 专用拦截方案，不应进入 iOS idjimg:// 图片加载链路。
// 每次创建独立的普通对象，避免宿主桥接层对共享 JS 对象引用处理不一致。
function createCoverTransform() {
  return {
    type: 'aes',
    key: 'f5d965df75336270',
    iv: '97b60394abc2fbe1',
    keyEncoding: 'utf8',
    mode: 'cbc',
    padding: 'none'
  };
}
function isBiaceaCover(url) {
  const m = /^https?:\/\/([^/?#]+)/i.exec(String(url || ''));
  const host = m ? m[1].toLowerCase() : '';
  return /(^|\.)biacea\.cn$/.test(host);
}
function isAESCover(url) {
  const m = /^https?:\/\/([^/?#]+)/i.exec(String(url || ''));
  const host = m ? m[1].toLowerCase() : '';
  // 野果当前图片 CDN 默认返回与黄果 AI 相同的 AES-128-CBC NoPadding 密文。
  return isBiaceaCover(url) || host === 'pic.nsxxlj.cn' || host.endsWith('.nsxxlj.cn') || host === 'pic.vojggi.cn';
}
function setCover(item, cover) {
  const u = clean(cover);
  if (!u) return;
  // 野果返回的是竖版海报；显式标记，避免插件站点默认按长视频横版封面布局。
  item.orientation = 'portrait';
  // 图片 URL 保持原样，避免旧版 Android 解密标记污染原始 URL。
  item.cover = u;
  // headers 与 transform 始终作为独立普通对象随封面返回。
  item.coverHeaders = { Referer: ORIGIN + '/' };
  if (isAESCover(u)) {
    item.coverTransform = createCoverTransform();
    // 兼容使用通用图片 transform 字段的旧版插件宿主；当前 iOS 宿主读取 coverTransform。
    item.transform = createCoverTransform();
  } else {
    delete item.coverTransform;
    delete item.transform;
  }
}
function yeguoEpisodePage(id, number) {
  return ORIGIN + '/drama/video/' + id + (number > 1 ? '/ep-' + number : '') + '/';
}
// 弹幕：官方 /api/playlet/danmakuList，mode 0 滚动 / 1 顶部 / 2 底部。
// 通过 idj1 的 danmaku 能力返回结构化条目，由 App 原生渲染。
function danmakuMode(v) {
  const s = clean(v).toLowerCase();
  if (s === '1' || s === 'top') return 'top';
  if (s === '2' || s === 'bottom') return 'bottom';
  return 'scroll';
}
function danmakuColor(v) {
  const s = clean(v).toUpperCase();
  return /^#[0-9A-F]{6}$/.test(s) ? s : '#FFFFFF';
}

export default {
  async home() {
    const res = await requestUrl(ORIGIN + '/');
    const doc = parseDoc(res.body, res.url);
    const items = pageItems(res.body, res.url).slice(0, 5);
    coverDiag('首页封面流程开始');
    const payloadMap = await fetchCoverMap(res.body, res.url);
    applyCovers(items, payloadMap, res.url);
    applyEpisodeMetadata(items, payloadMap);
    const categories = CATEGORIES.filter(function (c) {
      return !!doc.selectFirst('a[href*="/drama/' + c.id + '/"]');
    });
    return { categories: categories.length ? categories : CATEGORIES, items: items };
  },

  async category({ id, page = 1 }) {
    const p = Math.max(1, Number(page) || 1);
    const path = categoryPath(id, p);
    if (!path) throw host.error('E_NOT_FOUND', '未知的野果短剧分类');
    const res = await requestUrl(ORIGIN + path);
    const items = pageItems(res.body, res.url);
    coverDiag('分类封面流程开始：page=' + p);
    // HTML img.src 可能始终有占位图，不能以“已有 cover”判断正式封面是否存在。
    // 每页都读取 Nuxt payload，并让正式封面覆盖 HTML 懒加载占位图。
    const payloadMap = await fetchCoverMap(res.body, res.url);
    applyCovers(items, payloadMap, res.url);
    applyEpisodeMetadata(items, payloadMap);
    return { items: items, page: p, hasMore: items.length > 0 && hasNext(res.body, p) };
  },

  async search({ keyword, page = 1 }) {
    const q = clean(keyword);
    const p = Math.max(1, Number(page) || 1);
    if (!q) return { items: [], page: p, hasMore: false };

    // Use the same official search API as the native GuoApp provider.
    // The website's public HTML /search routes are not the actual search endpoint.
    const data = await yeguoApiCall('/api/search/result', {
      keyword: q, tab: 'video', page: String(p), limit: '20'
    });
    const rows = Array.isArray(data.list) ? data.list : [];
    if (rows.length > 500) throw host.error('E_PARSE', '野果搜索结果数量异常');
    const seen = {};
    const items = [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i] || {};
      const id = clean(row.video_id || row.id);
      const title = clean(row.title);
      if (!/^\d+$/.test(id) || !title || seen[id]) continue;
      seen[id] = true;
      const item = { id: id, title: title };
      setCover(item, yeguoCover(row.cover, ORIGIN));
      if (items.length < 3) coverDiag('搜索封面：scheme=' + (/^https:/i.test(item.cover) ? 'https' : 'http') + '，host=' + coverHost(item.cover) + '，AESTransform=' + !!(item.coverTransform && item.coverTransform.type === 'aes'));
      const count = Number(row.episode_count || row.episodes || row.total_serial);
      if (Number.isFinite(count) && count > 0) {
        item.remarks = String(row.serialize_status) === '2'
          ? '全' + Math.floor(count) + '集'
          : '更新至' + Math.floor(count) + '集';
      }
      items.push(item);
    }
    const limit = Math.max(1, Number(data.limit || data.page_size || data.pageSize) || 20);
    const total = Number(data.total || data.total_count || data.totalCount);
    const hasMore = Number.isFinite(total) && total >= 0
      ? p * limit < total
      : rows.length >= limit;
    if (rows.length && !items.length) throw host.error('E_PARSE', '野果搜索接口返回数据，但未能识别剧集字段');
    return { items: items, page: p, hasMore: hasMore && items.length > 0 };
  },

  async detail({ id }) {
    const vid = clean(id);
    if (!/^\d+$/.test(vid)) throw host.error('E_NOT_FOUND', '无效的野果剧集 ID');
    const row = await yeguoApiCall('/api/playlet/detail', {
      video_id: vid, id: vid, episode_id: '0', related_limit: '0'
    });
    const returnedId = clean(row.video_id || row.id);
    if (returnedId !== vid) throw host.error('E_PARSE', '野果详情与请求剧集不匹配');
    const title = clean(row.title) || ('野果短剧 ' + vid);
    const episodes = Array.isArray(row.episodes) ? row.episodes : [];
    const seen = {};
    const normalized = [];
    for (let i = 0; i < episodes.length; i++) {
      const ep = episodes[i] || {};
      if (String(ep.is_adv) === '1' || ep.is_adv === true) continue;
      const epId = clean(ep.id), sort = Number(ep.sort);
      if (!/^\d+$/.test(epId) || !Number.isInteger(sort) || sort < 1 || seen[epId]) continue;
      seen[epId] = true;
      normalized.push({ id: epId, sort: sort, name: clean(ep.title) || ('第' + sort + '集') });
    }
    normalized.sort(function (a, b) { return a.sort - b.sort; });
    if (!normalized.length) throw host.error('E_PARSE', '野果详情接口未返回有效分集列表');
    const result = {
      title: title,
      desc: clean(row.description),
      lines: [{ name: '默认线路', episodes: normalized.map(function (ep) { return { id: ep.id, name: ep.name }; }) }]
    };
    setCover(result, yeguoCover(row.cover, ORIGIN));
    coverDiag('详情封面：id=' + vid + '，scheme=' + (/^https:/i.test(result.cover) ? 'https' : 'http') + '，host=' + coverHost(result.cover) + '，AESTransform=' + !!(result.coverTransform && result.coverTransform.type === 'aes'));
    return result;
  },

  async danmaku({ episodeKey, seriesId } = {}) {
    const ep = clean(episodeKey), sid = clean(seriesId);
    if (!/^\d+$/.test(ep) || !/^\d+$/.test(sid)) return { items: [] };
    const data = await yeguoApiCall('/api/playlet/danmakuList', {
      playlet_id: sid, video_id: sid, episode_id: ep
    });
    const rows = Array.isArray(data.list) ? data.list : [];
    const items = [];
    for (let i = 0; i < rows.length && items.length < 3000; i++) {
      const row = rows[i] || {};
      const time = Number(row.time);
      const text = clean(row.text).replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 200);
      if (!Number.isFinite(time) || time < 0 || !text) continue;
      items.push({ time: time, text: text, color: danmakuColor(row.color), mode: danmakuMode(row.mode) });
    }
    items.sort(function (a, b) { return a.time - b.time; });
    return { items: items };
  },

  async play({ episodeId, id }) {
    const ep = clean(episodeId);
    if (!/^\d+$/.test(ep)) throw host.error('E_PARSE', '无效的野果剧集播放 ID');
    const dramaId = clean(id);
    const row = await yeguoApiCall('/api/playlet/play', {
      playlet_id: dramaId, video_id: dramaId, episode_id: ep
    });
    if (clean(row.id) !== ep || (dramaId && clean(row.playlet_id) !== dramaId)) {
      throw host.error('E_PARSE', '野果返回的播放地址与请求分集不匹配');
    }
    if (String(row.is_adv) === '1' || row.is_adv === true) throw host.error('E_NOT_FOUND', '野果未返回该集正片');
    const referer = yeguoEpisodePage(dramaId || clean(row.playlet_id), Number(row.episode_sort) || 1);
    const streams = [], seen = {};
    ['video_url', 'video_url_h265'].forEach(function (field) {
      const raw = clean(row[field]);
      let media = absolute(raw, referer);
      // This official playback CDN currently returns an HTTP URL. Keep the
      // app's HTTPS-only media policy: upgrade only this exact known host.
      if (/^http:\/\/(?:op\.micgqv\.cn|op\.orwebn\.cn)(?=[:/])/i.test(media)) {
        media = media.replace(/^http:\/\//i, 'https://');
      }
      if (!media || !/^https:\/\//i.test(media) || seen[media]) return;
      seen[media] = true;
      streams.push({
        name: clean(row.resolution) || (field === 'video_url_h265' ? 'H.265' : '默认线路'),
        url: media,
        format: /\.m3u8(?:[?#]|$)/i.test(media) ? 'hls' : 'mp4',
        headers: { Referer: referer }
      });
    });
    if (!streams.length) throw host.error('E_PARSE', '野果播放接口未返回有效 m3u8/MP4 地址');
    return { streams: streams };
  }};
