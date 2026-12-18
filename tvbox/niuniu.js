// 牛牛视频 TVBox 爬虫（drpy 格式，iDuanJu TVBox 运行时）
// 接口：https://nn.123xiangshang.com:35620（非标准端口，idj1 插件被主程序拦截，故走 TVBox）
// 响应为 AES-128-ECB 加密的 base64，密钥 = 请求相对路径前 16 字符、不足补 "0"。
// 电影/剧集/综艺/动漫/短剧多为直链 m3u8；成人分类走 IP 解析线路，play 时现解析。
// 成人分类封面在各源站图床上，App 直接加载被图床拦（原作者与仓插件均未解决）；
// 这里把封面改走本地代理，proxy() 带源站 Referer + 浏览器 UA 现取图片。

const BASE = 'https://nn.123xiangshang.com:35620';
const UA = 'okhttp/4.9.3';
const PAGE_SIZE = 12;

const CATEGORIES = [
  { id: '1', name: '电影' },
  { id: '2', name: '剧集' },
  { id: '3', name: '综艺' },
  { id: '4', name: '动漫' },
  { id: '5', name: '短剧' },
  { id: '11', name: '直播' },
  { id: '10', name: '热舞' },
  { id: '7', name: '传媒' },
  { id: '8', name: '吃瓜' },
  { id: '6', name: '福利' },
  { id: '9', name: '午夜' },
  { id: '12', name: 'AI短剧' },
  { id: '13', name: '滴滴' },
  { id: '14', name: '嗒嗒' },
];

const LINE_NAMES = {
  bfzy: '暴风资源',
  tkzy: '天空资源',
  lzzy: '量子资源',
  kkzy: '豪华资源',
  ffzy: '菲菲资源',
  jszy: '极速资源',
  jyzy: '金鹰资源',
  snzy: '索尼资源',
  xj: '香蕉资源',
  '91gc': '午夜资源',
  thzy: '传媒资源',
  meiju: '热舞资源',
  djzy: '牛牛短剧',
  paopao: 'AI短剧',
  madou: '牛牛吃瓜',
  nnzy10: '牛牛吃瓜',
  leidian: '滴滴资源',
  dle: '牛牛视频',
  zbjx: '牛牛直播',
};

// 解析线路：episode.url 是 token，play 时请求解析接口换真实地址（响应同样 AES-ECB 加密）
const PARSERS = {
  xj: { base: 'http://82.156.24.206:12345', path: '/jx/xj22.php?id=' },
  '91gc': { base: 'http://91.110.167.179:6100', path: '/jx/wy.php?id=' },
  thzy: { base: 'http://91.110.167.179:856', path: '/jx/thz.php?id=' },
  meiju: { base: 'http://82.156.24.206:12345', path: '/jx/jxm.php?url=' },
  djzy: { base: 'http://82.156.24.206:12345', path: '/jx/dj.php?url=' },
  paopao: { base: 'http://116.211.150.40:856', path: '/duanju/dj.php?id=' },
  madou: { base: 'http://116.211.150.40:5231', path: '/cg/jx.php?id=' },
  nnzy10: { base: 'http://116.211.150.40:5231', path: '/cg/jx.php?id=' },
  leidian: { base: 'http://91.110.167.178:199', path: '/mg/jx.php?id=' },
  dle: { base: 'http://91.110.167.179:856', path: '/jx/dlejx.php?id=' },
  zbjx: { base: 'http://192.144.141.22', path: '/jx/migu.php?id=' },
};

function clean(v) {
  if (typeof v === 'number') return String(v);
  if (typeof v !== 'string') return '';
  return v.replace(/\s+/g, ' ').trim();
}

// 已知被图床拦截的成人封面域名；阿里/虎牙/网易图床能直连，不走代理
const COVER_PROXY_HOSTS = ['91gc.com', 'xjimg.com', 'hsck.com', 'ppcg.com', 'hgai.com', 'mgsp.com', 'dle.com'];
const BROWSER_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

function cover(pic) {
  const url = clean(pic);
  if (!/^https?:\/\//i.test(url) || typeof getProxy !== 'function') return url;
  const host = (url.match(/^https?:\/\/([^/:]+)/i) || [])[1] || '';
  const blocked = COVER_PROXY_HOSTS.some((h) => host === h || host.endsWith('.' + h));
  if (!blocked) return url;
  try {
    return getProxy(true) + '&pic=' + encodeURIComponent(url);
  } catch (e) {
    return url;
  }
}

// 本地代理入口：带源站 Referer 现取封面图，base64 原样返回
function proxyCover(params) {
  const pic = clean(params && params.pic);
  if (!/^https?:\/\//i.test(pic)) return [404, 'text/plain; charset=utf-8', ''];
  const origin = (pic.match(/^(https?:\/\/[^/]+)/i) || [])[1] || '';
  const r = req(pic, {
    headers: { Referer: origin + '/', 'User-Agent': BROWSER_UA, Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' },
    buffer: 2,
    timeout: 15000,
  });
  if (!r || r.code < 200 || r.code >= 300 || !r.content) return [404, 'text/plain; charset=utf-8', ''];
  let type = '';
  for (const key of Object.keys(r.headers || {})) {
    if (key.toLowerCase() === 'content-type') type = String(r.headers[key]).split(';')[0].trim();
  }
  if (!/^image\//i.test(type)) type = 'image/jpeg';
  return { code: 200, type, content: r.content, buffer: 2 };
}

function decodeBody(relative, body) {
  const text = String(body || '').trim();
  if (!text) throw new Error('牛牛视频接口返回空数据');
  if (text[0] === '{' || text[0] === '[') return text;
  const key = relative.slice(0, 16).padEnd(16, '0');
  const plain = aesX('AES/ECB/PKCS7', false, text, true, key, '', false);
  if (!plain) throw new Error('牛牛视频接口数据解码失败');
  return plain;
}

function parseJson(text) {
  // vod_id 可能超过 JS 安全整数，先转成字符串再解析
  return JSON.parse(String(text).replace(/"vod_id":(\d+)/g, '"vod_id":"$1"'));
}

function fetchText(url, ua) {
  let last = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = req(url, { headers: { 'User-Agent': ua }, timeout: 15000 });
    if (r && r.content) return r.content;
    last = r;
  }
  throw new Error('牛牛视频请求失败，请检查网络后重试' + (last && last.error ? '（' + last.error + '）' : ''));
}

// params 顺序固定为 page、wd、type_id：解密密钥取相对路径前 16 字符，顺序不能变
function apiGet(path, params) {
  const query = params.map((p) => encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1])).join('&');
  const relative = '/' + path + (query ? '?' + query : '');
  const text = decodeBody(relative, fetchText(BASE + relative, UA));
  let payload;
  try {
    payload = parseJson(text);
  } catch (e) {
    throw new Error('牛牛视频接口返回内容无法解析');
  }
  if (!payload || typeof payload !== 'object') throw new Error('牛牛视频接口返回内容无效');
  if (Number(payload.status) !== 0) throw new Error('牛牛视频接口返回：' + (clean(payload.msg) || '请求未完成'));
  return payload.data;
}

function listPage(page, category, keyword) {
  const params = [['page', page]];
  if (keyword) params.push(['wd', keyword]);
  if (category) params.push(['type_id', category]);
  const rows = apiGet('list', params);
  if (!Array.isArray(rows)) throw new Error('牛牛视频列表数据格式无效');
  const list = [];
  for (const row of rows) {
    const id = clean(row.vod_id);
    const name = clean(row.vod_name);
    if (!/^\d+$/.test(id) || !name) continue;
    list.push({
      vod_id: id,
      vod_name: name,
      vod_pic: cover(row.vod_pic),
      vod_remarks: clean(row.vod_remarks),
    });
  }
  return { list, hasMore: rows.length >= PAGE_SIZE };
}

function pageResult(page, result) {
  const pg = Math.max(1, parseInt(page, 10) || 1);
  const pagecount = result.hasMore ? pg + 1 : pg;
  return {
    list: result.list,
    page: pg,
    pagecount,
    limit: PAGE_SIZE,
    total: pagecount * PAGE_SIZE,
  };
}

function episodeName(name, index) {
  const title = clean(name).replace(/[$#]/g, ' ');
  return title || '第' + index + '集';
}

function detailLines(data) {
  const lines = [];
  for (const source of Array.isArray(data.sources) ? data.sources : []) {
    if (!source || typeof source !== 'object') continue;
    const episodes = (Array.isArray(source.episodes) ? source.episodes : []).filter(
      (ep) => ep && typeof ep === 'object' && typeof ep.url === 'string' && ep.url.trim() !== ''
    );
    if (!episodes.length) continue;
    const playerId = clean(source.player_id);
    const direct = /^https?:\/\//i.test(episodes[0].url.trim());
    if (!direct && !PARSERS[playerId]) continue; // 无解析器的 token 线路播不了，不展示
    lines.push({ playerId, direct, episodes });
  }
  // 直链线路排前面，解析线路在后
  lines.sort((a, b) => (a.direct === b.direct ? 0 : a.direct ? -1 : 1));
  return lines;
}

function parseHeaderText(text) {
  const out = {};
  for (const raw of String(text || '').split(/\r?\n/)) {
    const cut = raw.indexOf(':');
    if (cut > 0) {
      const key = raw.slice(0, cut).trim();
      const value = raw.slice(cut + 1).trim();
      if (key && value) out[key] = value;
    }
  }
  return out;
}

function resolveParser(playerId, token) {
  const def = PARSERS[playerId];
  if (!def) throw new Error('牛牛视频暂不支持该播放线路');
  const relative = def.path + token;
  const text = decodeBody(relative, fetchText(def.base + relative, 'Mozilla/5.0'));
  let payload;
  try {
    payload = parseJson(text);
  } catch (e) {
    throw new Error('牛牛视频解析线路返回内容无法解析');
  }
  if (!payload || clean(payload.code) !== '200') {
    throw new Error('牛牛视频解析线路返回：' + (clean(payload && payload.msg) || '解析未完成'));
  }
  const url = clean(payload.url);
  if (!/^https?:\/\//i.test(url)) throw new Error('牛牛视频解析线路未返回有效播放地址');
  return { url, header: parseHeaderText(payload.headers || payload.header || '') };
}

let homeCache = null;

export default {
  init(ext) {},

  home(filter) {
    const result = listPage(1, '', '');
    homeCache = result.list;
    return {
      class: CATEGORIES.map((c) => ({ type_id: c.id, type_name: c.name })),
      list: result.list,
    };
  },

  homeVod() {
    if (homeCache) return { list: homeCache };
    return { list: listPage(1, '', '').list };
  },

  category(tid, pg, filter, extend) {
    return pageResult(pg, listPage(Math.max(1, parseInt(pg, 10) || 1), clean(tid), ''));
  },

  detail(id) {
    const vodId = clean(Array.isArray(id) ? id[0] : id);
    if (!/^\d+$/.test(vodId)) throw new Error('牛牛视频视频 ID 无效');
    const data = apiGet('detail', [['vod_id', vodId]]);
    if (!data || typeof data !== 'object') throw new Error('牛牛视频详情数据格式无效');
    const lines = detailLines(data);
    if (!lines.length) throw new Error('牛牛视频该视频暂无可播放线路');
    const usedNames = {};
    const from = [];
    const urls = [];
    for (const line of lines) {
      let name = LINE_NAMES[line.playerId] || line.playerId || '线路';
      if (usedNames[name]) name = name + '·' + line.playerId;
      usedNames[name] = true;
      from.push(name);
      urls.push(
        line.episodes
          .map((ep, i) => {
            const url = line.direct ? ep.url.trim() : line.playerId + '@@' + ep.url.trim();
            return episodeName(ep.name, i + 1) + '$' + url;
          })
          .join('#')
      );
    }
    return {
      list: [
        {
          vod_id: vodId,
          vod_name: clean(data.vod_name),
          vod_pic: cover(data.vod_pic),
          vod_remarks: clean(data.vod_remarks),
          vod_year: clean(data.vod_year),
          vod_area: clean(data.vod_area),
          vod_actor: clean(data.vod_actor),
          vod_director: clean(data.vod_director),
          vod_content: clean(data.vod_content || data.vod_blurb),
          vod_play_from: from.join('$$$'),
          vod_play_url: urls.join('$$$'),
        },
      ],
    };
  },

  search(wd, quick, pg) {
    const keyword = clean(wd);
    if (!keyword) return { list: [] };
    return pageResult(pg, listPage(Math.max(1, parseInt(pg, 10) || 1), '', keyword));
  },

  play(flag, id, flags) {
    const raw = clean(id);
    if (/^https?:\/\//i.test(raw)) return { parse: 0, url: raw };
    const cut = raw.indexOf('@@');
    if (cut < 0) throw new Error('牛牛视频播放信息无效，请刷新详情');
    const resolved = resolveParser(raw.slice(0, cut), raw.slice(cut + 2));
    const out = { parse: 0, url: resolved.url };
    if (Object.keys(resolved.header).length) out.header = resolved.header;
    return out;
  },

  proxy(params) {
    return proxyCover(params);
  },
};
