// 足球直播 · 88看球公开赛事页接入
// 只解析公开赛事信息与线路清单；不执行第三方脚本、不代理媒体、不绕过访问控制。
const ORIGIN = 'https://www.88kanqiu.cx';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1';
const LEAGUES = [
  { id: 'all', name: '全部足球' }, { id: '英超', name: '英超' },
  { id: '西甲', name: '西甲' }, { id: '意甲', name: '意甲' },
  { id: '德甲', name: '德甲' }, { id: '法甲', name: '法甲' },
  { id: '欧冠', name: '欧冠' }, { id: '欧联', name: '欧联' },
  { id: '中超', name: '中超' }, { id: '亚冠', name: '亚冠' },
  { id: '足总杯', name: '足总杯' }, { id: '美职联', name: '美职联' }
];
const NON_FOOTBALL = /篮球|男篮|女篮|NBA|CBA|WNBA|NBL|排球|羽毛球|乒乓球|网球|棒球|冰球|橄榄球|手球|拳击|搏击|斯诺克|台球|高尔夫|赛车|电竞/i;

function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
function fail(code, message) { throw host.error(code, message); }
function decodeHTML(v) {
  return String(v || '').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
    .replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCharCode(parseInt(n, 16)); });
}
function textOf(html) {
  return decodeHTML(String(html || '').replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}
function classTexts(html, className) {
  const source = String(html || ''), out = [], open = /<([a-z0-9]+)\b([^>]*)>/gi;
  let m;
  while ((m = open.exec(source)) !== null) {
    const attr = /\bclass\s*=\s*(['"])(.*?)\1/i.exec(m[2]);
    if (!attr || attr[2].split(/\s+/).indexOf(className) < 0) continue;
    const close = new RegExp('</' + m[1] + '\\s*>', 'ig');
    close.lastIndex = open.lastIndex;
    const end = close.exec(source);
    if (!end) continue;
    const value = textOf(source.slice(open.lastIndex, end.index));
    if (value) out.push(value);
  }
  return out;
}
function targetListRows(html) {
  // 兼容旧版规则 .list-group .group-game-item；赛事卡片可能是 div 而非 li。
  const source = String(html || ''), rows = [], re = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(source)) !== null) {
    const cls = /\bclass\s*=\s*(['"])(.*?)\1/i.exec(m[2]);
    if (!cls || cls[2].split(/\s+/).indexOf('group-game-item') < 0) continue;
    const tag = m[1], token = new RegExp('</?' + tag + '[^>]*>', 'ig');
    token.lastIndex = m.index;
    let depth = 0, t, finish = -1;
    while ((t = token.exec(source)) !== null) {
      if (/^<\//.test(t[0])) depth--;
      else if (!/\/>$/.test(t[0])) depth++;
      if (depth === 0) { finish = token.lastIndex; break; }
    }
    if (finish > m.index) rows.push({ classes: cls[2].split(/\s+/), html: source.slice(m.index, finish) });
  }
  return rows;
}
function parseMatches(html) {
  const rows = targetListRows(html), matches = [];
  let currentDate = '';
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.classes.indexOf('live-list-group-time') >= 0) {
      const dm = /(\d{4})-(\d{2})-(\d{2})/.exec(textOf(row.html));
      currentDate = dm ? dm[1] + '-' + dm[2] + '-' + dm[3] : '';
      continue;
    }
    if (row.classes.indexOf('group-game-item') < 0) continue;
    const league = (classTexts(row.html, 'game-type')[0] || classTexts(row.html, 'd-none')[0] || '').replace(/联赛/g, '').trim();
    if (!league || NON_FOOTBALL.test(league)) continue;
    const idMatch = /\bdata-id\s*=\s*(['"])(\d+)\1/i.exec(row.html) ||
      /href\s*=\s*(['"])\/live\/(\d+)\/play\1/i.exec(row.html);
    const matchId = idMatch ? idMatch[2] : '';
    const teams = classTexts(row.html, 'team-name').concat(classTexts(row.html, 'home-team')).concat(classTexts(row.html, 'away-team')).filter(function (v, n, a) { return v && a.indexOf(v) === n; });
    if (!/^\d+$/.test(matchId) || teams.length < 2) continue;
    const timeText = classTexts(row.html, 'category-game-time')[0] || '';
    const tm = /(\d{1,2}:\d{2})/.exec(timeText);
    const link = /<a\b[^>]*href\s*=\s*(['"])\/live\/\d+\/play\1[^>]*>([\s\S]*?)<\/a>/i.exec(row.html);
    const label = link ? textOf(link[2]) : '';
    let status = 'upcoming';
    if (/已结束|完场|完赛|比赛结束|回看|赛后|\bFT\b/i.test(label)) status = 'finished';
    else if (/取消/.test(label)) status = 'cancelled';
    else if (/腰斩/.test(label)) status = 'abandoned';
    else if (/延期|推迟/.test(label)) status = 'postponed';
    else if (/直播|进行|半场|加时|点球/.test(label)) status = 'live';
    matches.push({ id: matchId, league: league, home: teams[0], away: teams[1],
      kickoff: tm ? tm[1] : '', date: currentDate, status: status });
  }
  const seen = Object.create(null);
  return matches.filter(function (m) {
    if (seen[m.id]) return false;
    seen[m.id] = true;
    return true;
  });
}
async function requestText(url, referer) {
  const res = await host.http.request({
    url: url,
    headers: { 'User-Agent': UA, 'Referer': referer || ORIGIN + '/',
      'Accept': 'text/html,application/json, text/plain, */*', 'Accept-Language': 'zh-CN,zh;q=0.9' },
    timeout: 25000
  });
  if (!res || res.status < 200 || res.status >= 300) {
    fail(res && res.status === 404 ? 'E_NOT_FOUND' : 'E_HTTP',
      '88看球请求失败：HTTP ' + (res ? res.status : 0));
  }
  return String(res.body == null ? '' : res.body);
}
async function loadMatches() {
  const html = await requestText(ORIGIN + '/', ORIGIN + '/');
  const items = parseMatches(html);
  if (!items.length) {
    const classes = ['group-game-item','game-type','team-name','d-none','btn'];
    const counts = {};
    const attrs = html.match(/\bclass\s*=\s*(['"])(.*?)\1/gi) || [];
    for (let i = 0; i < classes.length; i++) {
      counts[classes[i]] = 0;
      for (let j = 0; j < attrs.length; j++) {
        const value = attrs[j].replace(/^class\s*=\s*(['"])/i, '').replace(/(['"])$/,'');
        if (value.split(/\s+/).indexOf(classes[i]) >= 0) counts[classes[i]]++;
      }
    }
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    const scripts = [], sr = /<script\b[^>]*\bsrc\s*=\s*(['"])(.*?)\1/gi;
    let sm;
    while ((sm = sr.exec(html)) !== null && scripts.length < 6) scripts.push(sm[2]);
    host.log('足球直播诊断：' + JSON.stringify({length:html.length,title:title ? textOf(title[1]).slice(0,80) : '',classes:counts,scripts:scripts}));
    fail('E_PARSE', '首页未识别到赛事，已记录页面结构诊断日志');
  }
  host.log('足球直播：首页识别到 ' + items.length + ' 场赛事');
  return items;
}
function leaguePathFromHtml(html, leagueId) {
  const aliases = {
    '英超': ['英超','英格兰超级联赛'],
    '西甲': ['西甲','西班牙甲级联赛'],
    '意甲': ['意甲','意大利甲级联赛'],
    '德甲': ['德甲','德国甲级联赛'],
    '法甲': ['法甲','法国甲级联赛'],
    '欧冠': ['欧冠','欧冠杯','欧洲冠军联赛'],
    '欧联': ['欧联','欧联杯','欧洲联赛'],
    '中超': ['中超','中国足球超级联赛'],
    '亚冠': ['亚冠','亚冠精英','亚冠联赛'],
    '足总杯': ['足总杯','英格兰足总杯'],
    '美职联': ['美职联','美职业','美国职业足球大联盟']
  };
  const names = aliases[leagueId] || [leagueId];
  const re = /<a\b([^>]*?)href\s*=\s*(['"])(\/match\/\d+\/live(?:\?[^'"]*)?)\2([^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const label = textOf(m[5]).replace(/直播|赛事|联赛/g, '').trim();
    if (!label) continue;
    for (let i = 0; i < names.length; i++) {
      if (label.indexOf(names[i]) >= 0 || names[i].indexOf(label) >= 0) {
        return m[3].split('?')[0];
      }
    }
  }
  return '';
}
function matchItem(m) {
  const time = [m.date, m.kickoff].filter(Boolean).join(' ');
  const status = m.status === 'live' ? '直播中' : m.status === 'finished' ? '已结束' :
    m.status === 'postponed' ? '延期' : m.status === 'cancelled' ? '已取消' : (time || '即将开始');
  return { id: m.id, title: m.home + ' vs ' + m.away, remarks: status,
    desc: [m.league, time].filter(Boolean).join(' · ') };
}
function decodeBase64Utf8(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let input = String(value || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  input += '='.repeat((4 - input.length % 4) % 4);
  let bytes = '';
  for (let i = 0; i < input.length; i += 4) {
    const a = alphabet.indexOf(input[i]), b = alphabet.indexOf(input[i + 1]);
    const c = input[i + 2] === '=' ? 0 : alphabet.indexOf(input[i + 2]);
    const d = input[i + 3] === '=' ? 0 : alphabet.indexOf(input[i + 3]);
    if (a < 0 || b < 0 || c < 0 || d < 0) fail('E_PARSE', '88看球线路清单 Base64 格式错误');
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    bytes += String.fromCharCode((n >> 16) & 255);
    if (input[i + 2] !== '=') bytes += String.fromCharCode((n >> 8) & 255);
    if (input[i + 3] !== '=') bytes += String.fromCharCode(n & 255);
  }
  let encoded = '';
  for (let j = 0; j < bytes.length; j++) encoded += '%' + ('0' + bytes.charCodeAt(j).toString(16)).slice(-2);
  try { return decodeURIComponent(encoded); }
  catch (_) { fail('E_PARSE', '88看球线路清单 UTF-8 解码失败'); }
}
function parseSourceList(raw) {
  let envelope;
  try { envelope = JSON.parse(raw); }
  catch (_) {
    host.log('足球直播线路诊断：' + JSON.stringify({ responseLength: String(raw || '').length, json: false }));
    fail('E_PARSE', '88看球线路接口没有返回有效 JSON');
  }
  let payload = envelope && envelope.data;
  const diag = {
    responseLength: String(raw || '').length,
    envelopeKeys: envelope && typeof envelope === 'object' ? Object.keys(envelope).slice(0, 12) : [],
    dataType: payload === null ? 'null' : typeof payload,
    dataLength: typeof payload === 'string' ? payload.length : 0,
    dataLooksWrapped: typeof payload === 'string' ? payload.length > 8 : false
  };
  if (typeof payload === 'string') {
    const wrapped = payload.length > 8 ? payload.slice(6, -2) : '';
    if (!wrapped) {
      host.log('足球直播线路诊断：' + JSON.stringify(diag));
      fail('E_PARSE', '88看球线路数据为空');
    }
    try { payload = JSON.parse(decodeBase64Utf8(wrapped)); }
    catch (e) {
      diag.decodeError = clean(e && e.message ? e.message : e).slice(0, 100);
      host.log('足球直播线路诊断：' + JSON.stringify(diag));
      fail('E_PARSE', '88看球线路数据解码失败，请查看线路诊断日志');
    }
  }
  const links = payload && Array.isArray(payload.links) ? payload.links : [];
  const validLinks = links.filter(function (item) {
    return item && typeof item === 'object' && clean(item.name) && clean(item.url);
  });
  diag.payloadType = payload === null ? 'null' : typeof payload;
  diag.payloadKeys = payload && typeof payload === 'object' ? Object.keys(payload).slice(0, 12) : [];
  diag.linksType = Array.isArray(links) ? 'array' : typeof links;
  diag.linksCount = links.length;
  diag.validLinksCount = validLinks.length;
  diag.firstLinkKeys = validLinks.length ? Object.keys(validLinks[0]).slice(0, 12) : [];
  diag.firstUrlShape = validLinks.length ? safeUrlShape(validLinks[0].url) : null;
  host.log('足球直播线路诊断：' + JSON.stringify(diag));
  if (!validLinks.length) fail('E_NOT_FOUND', '这场比赛暂时没有可识别的公开线路');
  return validLinks;
}
function hostOf(url) {
  const m = /^https:\/\/([^/:?#]+)/i.exec(String(url || ''));
  return m ? m[1].toLowerCase() : '';
}
function safeUrlShape(rawUrl) {
  const url = clean(rawUrl);
  const host = hostOf(url) || (url.indexOf('//') === 0 ? hostOf('https:' + url) : '');
  const pathMatch = /^https?:\/\/[^/?#]+([^?#]*)/i.exec(url);
  const path = pathMatch ? pathMatch[1] : '';
  const queryMatch = /\?([^#]*)/.exec(url);
  const queryKeys = [];
  if (queryMatch) {
    const parts = queryMatch[1].split('&');
    for (let i = 0; i < parts.length; i++) {
      const eq = parts[i].indexOf('=');
      const key = (eq < 0 ? parts[i] : parts[i].slice(0, eq)).toLowerCase();
      if (key && queryKeys.indexOf(key) < 0) queryKeys.push(key);
    }
  }
  return {
    length: url.length,
    protocol: /^https:\/\//i.test(url) ? 'https' : /^http:\/\//i.test(url) ? 'http' : url.indexOf('//') === 0 ? 'protocol-relative' : 'other',
    host: host || 'unknown',
    pathKind: /\.m3u8(?:$|[?#])/i.test(url) ? 'm3u8' : /\/m3u8\.html(?:$|[?#])/i.test(url) ? 'player-page' : 'other',
    queryKeys: queryKeys
  };
}
function hlsFromLink(rawUrl) {
  let url = clean(rawUrl);
  if (!url) return null;
  // 88看球线路可能返回 //host/path 或 http 地址，统一为 HTTPS。
  if (url.indexOf('//') === 0) url = 'https:' + url;
  if (/^http:\/\//i.test(url)) url = url.replace(/^http:/i, 'https:');
  if (!/^https:\/\//i.test(url)) return null;

  function acceptedMedia(media, referer) {
    const value = clean(media).split('#')[0];
    if (!/^https:\/\//i.test(value) || !/\.m3u8(?:[?#]|$)/i.test(value)) return null;
    const h = hostOf(value);
    // 仅允许已确认的公开 HLS CDN：原有 ooo0ooo 与 88 看球提供的 rtmpcdn。
    const allowedHost = /(?:^|\.)ooo0ooo\.top$/.test(h) || h === 'rtmpcdn.com' || h === 'www.rtmpcdn.com' || h === 'spl.tiyucdn.com';
    if (!allowedHost) return null;
    return { url: value, referer: referer || ORIGIN + '/' };
  }

  const direct = acceptedMedia(url, ORIGIN + '/');
  if (direct) return direct;

  const host = hostOf(url);
  // 仅解析 88 看球公开播放器页，不执行页面脚本。
  if (host !== '88player.top' && !host.endsWith('.88player.top')) return null;
  const query = /\?([^#]*)/.exec(url);
  const params = query ? query[1].split('&') : [];
  for (let i = 0; i < params.length; i++) {
    const eq = params[i].indexOf('=');
    if (eq < 0) continue;
    const key = params[i].slice(0, eq).toLowerCase();
    let value = params[i].slice(eq + 1);
    if (key !== 'url' && key !== 'embed') continue;
    try { value = decodeURIComponent(value.replace(/\+/g, '%20')); } catch (_) {}
    if (key === 'embed') {
      try { value = decodeBase64Utf8(value); } catch (_) { continue; }
    }
    const resolved = acceptedMedia(value, url);
    if (resolved) return resolved;
  }
  return null;
}
function validMatchId(id) {
  const value = clean(id);
  if (!/^\d{1,12}$/.test(value)) fail('E_PARSE', '比赛编号无效');
  return value;
}
async function sourceLinks(matchId) {
  const id = validMatchId(matchId);
  const raw = await requestText(ORIGIN + '/live/' + id + '/source', ORIGIN + '/live/' + id + '/play');
  return parseSourceList(raw);
}
function matchMetaFromPage(html, fallback) {
  const titleMeta = /<meta[^>]+property=['"]og:title['"][^>]+content=['"]([^'"]+)/i.exec(html);
  const teams = classTexts(html, 'team-name');
  return { title: titleMeta ? textOf(titleMeta[1]) : (fallback ? fallback.home + ' vs ' + fallback.away : '足球赛事'),
    desc: fallback ? [fallback.league, fallback.date, fallback.kickoff, fallback.status].filter(Boolean).join(' · ') : '',
    teams: teams };
}
function findMatch(id, items) {
  for (let i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
  return null;
}
export default {
  async init() { host.log('足球直播：88看球公开赛事接入已加载'); },
  async home() {
    const matches = await loadMatches();
    return { categories: LEAGUES, items: matches.slice(0, 30).map(matchItem) };
  },
  async category({ id = 'all', page = 1 } = {}) {
    const p = Math.max(1, Math.floor(Number(page) || 1));
    const leagueId = clean(id || 'all');
    let matches;
    if (!leagueId || leagueId === 'all') {
      matches = await loadMatches();
    } else {
      // 联赛分类应读取 88 看球自己的联赛页，不能只筛首页有限的 60 场赛事。
      const homeHtml = await requestText(ORIGIN + '/', ORIGIN + '/');
      const leaguePath = leaguePathFromHtml(homeHtml, leagueId);
      if (leaguePath) {
        const leagueHtml = await requestText(ORIGIN + leaguePath, ORIGIN + '/');
        matches = parseMatches(leagueHtml);
        host.log('足球直播：联赛 ' + leagueId + ' 页面 ' + leaguePath + ' 识别到 ' + matches.length + ' 场赛事');
      } else {
        const homeMatches = parseMatches(homeHtml);
        matches = homeMatches.filter(function (m) { return m.league.indexOf(leagueId) >= 0; });
        host.log('足球直播：未在首页导航找到 ' + leagueId + ' 联赛入口，回退筛选首页，匹配 ' + matches.length + ' 场');
      }
    }
    const size = 30, start = (p - 1) * size;
    return { items: matches.slice(start, start + size).map(matchItem), page: p, hasMore: start + size < matches.length };
  },
  async search({ keyword = '', page = 1 } = {}) {
    const q = clean(keyword).toLowerCase(), p = Math.max(1, Math.floor(Number(page) || 1));
    if (!q) return { items: [], page: p, hasMore: false };
    const matches = await loadMatches();
    const filtered = matches.filter(function (m) { return [m.league, m.home, m.away].join(' ').toLowerCase().indexOf(q) >= 0; });
    const size = 30, start = (p - 1) * size;
    return { items: filtered.slice(start, start + size).map(matchItem), page: p, hasMore: start + size < filtered.length };
  },
  async detail({ id } = {}) {
    const matchId = validMatchId(id);
    const results = await Promise.all([
      requestText(ORIGIN + '/live/' + matchId + '/play', ORIGIN + '/'),
      sourceLinks(matchId)
    ]);
    let fallback = null;
    try { fallback = findMatch(matchId, await loadMatches()); } catch (_) {}
    const meta = matchMetaFromPage(results[0], fallback), links = results[1], lines = [];
    for (let i = 0; i < links.length; i++) {
      lines.push({ name: clean(links[i].name) || ('线路 ' + (i + 1)),
        episodes: [{ id: matchId + '::' + i, name: '立即播放' }] });
    }
    return { title: meta.title,
      desc: [meta.desc, '公开线路：' + lines.length, '播放地址将在选择线路后实时解析'].filter(Boolean).join('\n'),
      lines: lines };
  },
  async play({ episodeId } = {}) {
    const value = clean(episodeId), split = value.indexOf('::');
    if (split <= 0) fail('E_PARSE', '比赛线路编号无效');
    const matchId = validMatchId(value.slice(0, split)), indexText = value.slice(split + 2);
    if (!/^\d{1,4}$/.test(indexText)) fail('E_PARSE', '线路序号无效');
    const index = Number(indexText), links = await sourceLinks(matchId);
    if (index >= links.length) fail('E_NOT_FOUND', '该线路已失效，请返回详情刷新线路');
    const link = links[index];
    const shapeInfo = safeUrlShape(link.url);
    host.log('足球直播播放诊断：' + JSON.stringify({ matchId: matchId, lineIndex: index, lineName: clean(link.name), urlShape: shapeInfo }));
    const resolved = hlsFromLink(link.url);
    if (!resolved) {
      const raw = clean(link.url);
      const host = hostOf(raw) || (raw.indexOf('//') === 0 ? hostOf('https:' + raw) : '');
      const shape = /embed=/i.test(raw) ? 'embed参数' : /[?&]url=/i.test(raw) ? 'url参数' : /m3u8/i.test(raw) ? 'm3u8地址' : '其他地址';
      fail('E_UNSUPPORTED', '线路暂不支持：' + clean(link.name) + '（' + (host || '未知域名') + '，' + shape + '）');
    }
    return { streams: [{ name: clean(link.name) || '足球直播', url: resolved.url,
      format: 'hls', headers: { Referer: resolved.referer, 'User-Agent': UA } }] };
  }
};
