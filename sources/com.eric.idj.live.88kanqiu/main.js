// 88 Kanqiu independent football live provider — idj1 live protocol v1
// ESPN is the sole match-facts authority. 88 provides candidate metadata and playback links only.
const ORIGIN = "https://www.88kanqiu.cx";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/18.7 Mobile/15E148 Safari/604.1";
const NON_FOOTBALL = /篮球|男篮|女篮|NBA|CBA|WNBA|NBL|排球|羽毛球|乒乓球|网球|棒球|冰球|橄榄球|手球|拳击|搏击|斯诺克|台球|高尔夫|赛车|电竞/i;
const LEAGUES = [{id:"英超",name:"英超"},{id:"西甲",name:"西甲"},{id:"意甲",name:"意甲"},{id:"德甲",name:"德甲"},{id:"法甲",name:"法甲"},{id:"欧冠",name:"欧冠"},{id:"欧联",name:"欧联"},{id:"中超",name:"中超"},{id:"日职联",name:"日职联"},{id:"美职联",name:"美职联"}];
const MEDIA_DOMAINS = ["ooo0ooo.top","rtmpcdn.com","spl.tiyucdn.com","hls.szsummer.cn","hlsz.yjjcfw.com","play.aarray.cn","pul-tenm.gkykp.com","71edge.com","njscwh.com","hztx2020.com"];
let indexCache={at:0,items:[]}, indexTask=null, selected=Object.create(null);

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
    const close = new RegExp('</' + m[1] + '\s*>', 'ig');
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
    if (!cls) continue;
    const classes = cls[2].split(/\s+/);
    // Keep date-group headers in document order. Previously only game rows were
    // returned, so parseMatches could never read live-list-group-time dates.
    if (classes.indexOf('group-game-item') < 0 && classes.indexOf('live-list-group-time') < 0) continue;
    const tag = m[1], token = new RegExp('</?' + tag + '[^>]*>', 'ig');
    token.lastIndex = m.index;
    let depth = 0, t, finish = -1;
    while ((t = token.exec(source)) !== null) {
      if (/^<\//.test(t[0])) depth--;
      else if (!/\/>$/.test(t[0])) depth++;
      if (depth === 0) { finish = token.lastIndex; break; }
    }
    if (finish > m.index) rows.push({ classes: classes, html: source.slice(m.index, finish), start: m.index, end: finish });
  }
  return rows;
}
function classBlocks(html, className) {
  const source = String(html || ''), out = [], open = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
  let m;
  while ((m = open.exec(source)) !== null) {
    const attr = /\bclass\s*=\s*(['"])(.*?)\1/i.exec(m[2]);
    if (!attr || attr[2].split(/\s+/).indexOf(className) < 0) continue;
    const tag = m[1], token = new RegExp('</?' + tag + '[^>]*>', 'ig');
    token.lastIndex = m.index;
    let depth = 0, t, finish = -1;
    while ((t = token.exec(source)) !== null) {
      if (/^<\//.test(t[0])) depth--;
      else if (!/\/>$/.test(t[0])) depth++;
      if (depth === 0) { finish = token.lastIndex; break; }
    }
    if (finish > m.index) out.push(source.slice(m.index, finish));
  }
  return out;
}
function imageFromBlock(block) {
  const m = /<img\b[^>]*?\bsrc\s*=\s*(['"])(.*?)\1/i.exec(String(block || ''));
  return m ? m[2].replace(/&amp;/g, '&').trim() : '';
}
function teamLogos(rowHtml) {
  const named = classBlocks(rowHtml, 'team-name');
  const home = classBlocks(rowHtml, 'home-team');
  const away = classBlocks(rowHtml, 'away-team');
  const namedPair = named.length >= 2 ? named.slice(0, 2) : [];
  const namedLogos = namedPair.map(imageFromBlock);
  if (namedLogos.length === 2 && namedLogos.every(Boolean)) return namedLogos;
  if (home.length && away.length) {
    const teamPair = [imageFromBlock(home[0]), imageFromBlock(away[0])];
    if (teamPair.some(Boolean)) return teamPair;
  }
  return namedLogos;
}
function scoreFromRow(rowHtml) {
  const names = ['game-score', 'category-game-score', 'score'];
  for (let i = 0; i < names.length; i++) {
    const values = classTexts(rowHtml, names[i]);
    if (!values.length) continue;
    const m = /(?:^|\s)(\d{1,2})\s*[-:：]\s*(\d{1,2})(?:\s|$)/.exec(' ' + values[0] + ' ');
    if (m) return { home: Number(m[1]), away: Number(m[2]) };
  }
  return null;
}
function parseMatches(html, fallbackLeague, forceFallbackLeague) {
  const rows = targetListRows(html), matches = [];
  const trustedLeague = clean(fallbackLeague);
  let currentDate = '';
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.classes.indexOf('live-list-group-time') >= 0) {
      const dm = /(\d{4})-(\d{2})-(\d{2})/.exec(textOf(row.html));
      currentDate = dm ? dm[1] + '-' + dm[2] + '-' + dm[3] : '';
      continue;
    }
    if (row.classes.indexOf('group-game-item') < 0) continue;
    const rowLeague = (classTexts(row.html, 'game-type')[0] || classTexts(row.html, 'd-none')[0] || '').replace(/联赛/g, '').trim();
    // On a league-specific page the route itself is authoritative. Some 88 card
    // templates expose the first hidden team label through .d-none, not league.
    const rowTeams = classTexts(row.html, 'team-name');
    const rowHome = rowTeams[0] || classTexts(row.html, 'home-team')[0] || '';
    const rowAway = rowTeams[1] || classTexts(row.html, 'away-team')[0] || '';
    const rowLeagueIsTeam = rowLeague && (rowLeague === rowHome || rowLeague === rowAway);
    const league = forceFallbackLeague && trustedLeague ? trustedLeague :
      (trustedLeague && (!rowLeague || rowLeagueIsTeam) ? trustedLeague : rowLeague);
    if (!league || NON_FOOTBALL.test(league)) continue;
    const idMatch = /\bdata-id\s*=\s*(['"])(\d+)\1/i.exec(row.html) ||
      /href\s*=\s*(['"])\/live\/(\d+)\/play\1/i.exec(row.html);
    const matchId = idMatch ? idMatch[2] : '';
    const teamNames = classTexts(row.html, 'team-name');
    const teams = teamNames.length >= 2 ? teamNames.slice(0, 2) :
      classTexts(row.html, 'home-team').concat(classTexts(row.html, 'away-team'));
    if (!/^\d+$/.test(matchId) || teams.length < 2) continue;
    const logos = teamLogos(row.html);
    const score = scoreFromRow(row.html);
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
    // Only read explicitly named match-clock fields; kickoff time is not elapsed time.
    const clockClasses = ['game-minute', 'match-minute', 'live-minute', 'game-progress',
      'game-status', 'match-status', 'category-game-status', 'live-status'];
    let clockText = '';
    for (let ci = 0; ci < clockClasses.length && !clockText; ci++) {
      clockText = classTexts(row.html, clockClasses[ci])[0] || '';
    }
    if (!clockText && status === 'live') clockText = label;
    const clockMatch = status === 'live'
      ? /(?:^|[^0-9])(\d{1,3}(?:\+\d{1,2})?)(?:\s*['′’]|\s*分钟|\s*分)?(?:$|\s)/.exec(clockText)
      : null;
    const elapsedTime = clockMatch && Number(clockMatch[1].split('+')[0]) <= 130 ? clockMatch[1] : '';
    matches.push({ id: matchId, league: league, home: teams[0], away: teams[1],
      homeLogo: logos[0] || '', awayLogo: logos[1] || '',
      homeScore: score ? score.home : null, awayScore: score ? score.away : null,
      kickoff: tm ? tm[1] : '', date: currentDate, status: status, elapsedTime: elapsedTime });
  }
  const seen = Object.create(null);
  return matches.filter(function (m) {
    if (seen[m.id]) return false;
    seen[m.id] = true;
    return true;
  });
}
async function requestText(url, referer) {

function discoverFootballLeaguePaths(html) {
  const source = String(html || ''), paths = [], seen = Object.create(null);
  const re = /<a\b([^>]*?)href\s*=\s*(['"])(\/match\/\d+\/live(?:\?[^'"]*)?)\2([^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(source)) !== null) {
    const label = textOf(m[5]).replace(/直播|赛事|联赛/g, '').trim();
    const path = m[3].split('?')[0];
    if (!label || NON_FOOTBALL.test(label) || seen[path]) continue;
    const known = LEAGUES.some(function (league) {
      return league.id !== 'all' && (label.indexOf(league.name) >= 0 || league.name.indexOf(label) >= 0);
    });
    const footballLike = known || /足球|英超|英冠|英甲|英乙|西甲|西乙|意甲|德甲|法甲|荷甲|葡超|苏超|比甲|奥甲|土超|沙特|美职|中超|日职|韩K|欧冠|欧联|欧协|足总杯|联赛|杯赛|Premier|La Liga|Serie A|Bundesliga|Ligue|Eredivisie|MLS/i.test(label);
    if (!footballLike) continue;
    seen[path] = true;
    paths.push({ path: path, name: label });
  }
  return paths;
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
    '美职联': ['美职联','美职业','美国职业足球大联盟'],
    '日职联': ['日职联','日职','日本职业足球甲级联赛','日本J联赛','J联赛','J1联赛','J1 League','Japanese J League']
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
  const homeName = teamChineseName(m.home), awayName = teamChineseName(m.away);
  const leagueName = leagueChineseName({ slug: m.apiLeague, name: m.league }) || m.league;
  const scoreVisible = m.status === 'live' || m.status === 'finished';
  const status = m.status === 'live' ? '直播中' : m.status === 'finished' ? '已结束' :
    m.status === 'postponed' ? '延期' : m.status === 'cancelled' ? '已取消' :
    m.status === 'abandoned' ? '腰斩' : '未开始';
  return { id: m.id, title: homeName + ' vs ' + awayName, remarks: status,
    desc: [leagueName, time].filter(Boolean).join(' · '),
    liveMatch: {
      home: { name: homeName, logo: m.homeLogo || undefined },
      away: { name: awayName, logo: m.awayLogo || undefined },
      // 赛前接口可能把初始比分返回为 0-0；只有比赛开始或结束后才传比分。
      homeScore: scoreVisible && Number.isInteger(m.homeScore) ? m.homeScore : undefined,
      awayScore: scoreVisible && Number.isInteger(m.awayScore) ? m.awayScore : undefined,
      status: m.status === 'live' ? 'live' : m.status === 'finished' ? 'finished' : 'scheduled',
      date: m.date || undefined,
      kickoff: m.kickoff || undefined,
      league: leagueName || undefined,
      round: m.round || undefined,
      // 比赛分钟只通过 elapsedTime 传递，避免 API statusText 内含分钟时重复显示。
      statusText: m.status === 'live' ? '进行中' : m.status === 'finished' ? '完场' :
        m.status === 'postponed' ? '延期' : m.status === 'cancelled' ? '已取消' : '未开赛',
      elapsedTime: m.elapsedTime || undefined,
      apiLeague: m.apiLeague || undefined,
      apiEventId: m.apiEventId || undefined,
      sourceMatchId: m.sourceMatchId || undefined,
      apiStatusText: m.apiStatusText || undefined
    }
  };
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
  const m = /^https?:\/\/([^/:?#]+)/i.exec(String(url || ''));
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
function isAllowedMediaHost(host) {
  const h = clean(host).toLowerCase();
  // Exact hosts and the observed CDN subdomains (ooo0ooo.top / 71edge.com / jrs 直播 CDN).
  return /(?:^|\.)ooo0ooo\.top$/.test(h) ||
    /(?:^|\.)71edge\.com$/.test(h) ||
    /(?:^|\.)njscwh\.com$/.test(h) ||
    /(?:^|\.)hztx2020\.com$/.test(h) ||
    h === 'rtmpcdn.com' || h === 'www.rtmpcdn.com' ||
    h === 'spl.tiyucdn.com' || h === 'hls.szsummer.cn' ||
    h === 'hlsz.yjjcfw.com' ||
    h === 'play.aarray.cn' || h === 'pul-tenm.gkykp.com';
}
async function hlsFromLink(rawUrl) {
  let url = clean(rawUrl);
  if (!url) return null;
  // 88看球线路可能返回 //host/path 或 http 地址，统一为 HTTPS。
  if (url.indexOf('//') === 0) url = 'https:' + url;
  if (/^http:\/\//i.test(url)) url = url.replace(/^http:/i, 'https:');
  if (!/^https:\/\//i.test(url)) return null;

  function acceptedMedia(media, referer) {
    const value = clean(media).split('#')[0].replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(value) || !/\.m3u8(?:[?#]|$)/i.test(value)) return null;
    const h = hostOf(value);
    if (!isAllowedMediaHost(h)) return null;
    return { url: value, referer: referer || ORIGIN + '/' };
  }

  const direct = acceptedMedia(url, ORIGIN + '/');
  if (direct) return direct;

  const sports = await resolveSportsTeam(url);
  if (sports) {
    const resolvedSports = acceptedMedia(sports.url, sports.referer);
    if (resolvedSports) return resolvedSports;
    host.log('足球直播：sportsteam 解密成功，但媒体地址未通过现有 CDN 白名单：' + JSON.stringify(safeUrlShape(sports.url)));
  }

  const playerHost = hostOf(url);
  // 88 看球有多种包装路径（不只有 /m3u8.html）；只提取明确的媒体参数，
  // 最终仍由 acceptedMedia 的 HTTPS + CDN 白名单校验，不执行网页脚本。
  if (playerHost !== '88player.top' && !playerHost.endsWith('.88player.top')) return null;
  const wrappedMedia = extract88PlayerMedia(url);
  if (wrappedMedia) {
    const resolved = acceptedMedia(wrappedMedia, url);
    if (resolved) return resolved;
  }

  return null;
}

// JRKAN / sportsteam 播放器公开页面解析：读取 encodedStr，Base64 解码后执行 XXTEA 解密。
// 不执行播放器页面脚本，不跟随 iframe 任意跳转；最终媒体地址仍由 acceptedMedia 白名单校验。

function decodeBase64Bytes(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let input = String(value || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  input += '='.repeat((4 - input.length % 4) % 4);
  const out = [];
  for (let i = 0; i < input.length; i += 4) {
    const a = alphabet.indexOf(input[i]), b = alphabet.indexOf(input[i + 1]);
    const c = input[i + 2] === '=' ? 0 : alphabet.indexOf(input[i + 2]);
    const d = input[i + 3] === '=' ? 0 : alphabet.indexOf(input[i + 3]);
    if (a < 0 || b < 0 || c < 0 || d < 0) fail('E_PARSE', '播放器 encodedStr Base64 格式错误');
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    out.push((n >>> 16) & 255);
    if (input[i + 2] !== '=') out.push((n >>> 8) & 255);
    if (input[i + 3] !== '=') out.push(n & 255);
  }
  return out;
}
function bytesToUtf8(bytes) {
  let encoded = '';
  for (let i = 0; i < bytes.length; i++) encoded += '%' + ('0' + (bytes[i] & 255).toString(16)).slice(-2);
  try { return decodeURIComponent(encoded); }
  catch (_) {
    // 保留可诊断的 ASCII 内容；无效 UTF-8 不应导致脚本崩溃。
    return bytes.map(function (b) { return b >= 32 && b < 127 ? String.fromCharCode(b) : ''; }).join('');
  }
}
function xxteaDecryptBase64(encoded) {
  const bytes = decodeBase64Bytes(encoded);
  if (!bytes.length || bytes.length % 4 !== 0) fail('E_PARSE', '播放器加密数据长度无效');
  const words = [];
  for (let i = 0; i < bytes.length; i += 4) {
    words.push((bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16) | (bytes[i + 3] << 24)) >>> 0);
  }
  if (words.length < 2) fail('E_PARSE', '播放器加密数据长度不足');
  const keyText = 'ABCDEFGHIJKLMNOPQRSTUVWX';
  const key = [];
  for (let k = 0; k < 16; k += 4) {
    key.push((keyText.charCodeAt(k) | (keyText.charCodeAt(k + 1) << 8) |
      (keyText.charCodeAt(k + 2) << 16) | (keyText.charCodeAt(k + 3) << 24)) >>> 0);
  }
  const n = words.length, delta = 0x9E3779B9;
  let rounds = 6 + Math.floor(52 / n), sum = (rounds * delta) >>> 0;
  let y = words[0], z;
  while (sum !== 0) {
    const e = (sum >>> 2) & 3;
    for (let p = n - 1; p > 0; p--) {
      z = words[p - 1];
      const mix = ((((z >>> 5) ^ (y << 2)) + ((y >>> 3) ^ (z << 4))) ^
        ((sum ^ y) + (key[(p & 3) ^ e] ^ z))) >>> 0;
      words[p] = (words[p] - mix) >>> 0;
      y = words[p];
    }
    z = words[n - 1];
    const mix0 = ((((z >>> 5) ^ (y << 2)) + ((y >>> 3) ^ (z << 4))) ^
      ((sum ^ y) + (key[e] ^ z))) >>> 0;
    words[0] = (words[0] - mix0) >>> 0;
    y = words[0];
    sum = (sum - delta) >>> 0;
  }
  const output = [];
  for (let j = 0; j < words.length; j++) {
    const w = words[j];
    output.push(w & 255, (w >>> 8) & 255, (w >>> 16) & 255, (w >>> 24) & 255);
  }
  return bytesToUtf8(output).replace(/\0+$/g, '').trim();
}
function playerPageInfo(rawUrl) {
  const raw = clean(rawUrl);
  const m = /^https?:\/\/([^/?#]+)(\/play\/(?:steam([A-Za-z0-9_-]+)\.html|(wen|pao|mgxl|wlive)\/?))(?:\?([^#]*))?/i.exec(raw);
  if (!m) return null;
  const host = m[1].toLowerCase();
  const allowed = ['play.sportsteam356.com','play.sportsteam368.com','m.sportsteam53.com','m.jw1104.com','play.jgdhds.com'];
  if (allowed.indexOf(host) < 0) return null;
  if (m[3]) return { host: host, path: m[2], type: 'steam', id: m[3] };
  const query = m[5] || '', params = query.split('&');
  let id = '';
  for (let i = 0; i < params.length; i++) {
    const eq = params[i].indexOf('=');
    if (eq < 0 || params[i].slice(0, eq).toLowerCase() !== 'id') continue;
    try { id = decodeURIComponent(params[i].slice(eq + 1).replace(/\+/g, '%20')); }
    catch (_) { id = params[i].slice(eq + 1); }
    break;
  }
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  return { host: host, path: m[2] + '?id=' + encodeURIComponent(id) + '&id2=', type: m[4].toLowerCase(), id: id };
}
async function resolveSportsTeam(rawUrl) {
  const info = playerPageInfo(rawUrl);
  if (!info) return null;
  const hosts = [info.host, 'play.sportsteam356.com', 'play.sportsteam368.com',
    'm.sportsteam53.com', 'm.jw1104.com'];
  const seen = Object.create(null);
  let lastStatus = 0;
  for (let i = 0; i < hosts.length; i++) {
    const h = hosts[i];
    if (seen[h]) continue;
    seen[h] = true;
    let html = '';
    let pageOrigin = 'https://' + h;
    try {
      html = await requestText(pageOrigin + info.path, pageOrigin + '/');
    } catch (e) {
      lastStatus = clean(e && e.message ? e.message : e).slice(0, 100);
    }
    // 部分播放器域（sportsteam368 / m.sportsteam53 / jgdhds 等）的设备侧 HTTPS 握手失败，
    // 但 HTTP 页面可公开访问。HTTP 仅用于读取播放器配置；解出的媒体地址仍必须是 HTTPS 且命中 CDN 白名单。
    if (!html) {
      pageOrigin = 'http://' + h;
      try { html = await requestText(pageOrigin + info.path, pageOrigin + '/'); }
      catch (e) { lastStatus = clean(e && e.message ? e.message : e).slice(0, 100); }
    }
    if (!html) continue;
    // steam<ID>.html 是赛事线路详情页：读取 data-play，再按 wen/pao/mgxl 优先级解析。
    if (info.type === 'steam') {
      const channels = [], re = /data-play\s*=\s*(['"])(\/play\/[^'"]+)\1[^>]*>[\s\S]*?<strong[^>]*>([^<]*)<\/strong>/gi;
      let cm;
      while ((cm = re.exec(html)) !== null) {
        const path = cm[2].replace(/&amp;/g, '&');
        const typeMatch = /^\/play\/(wen|pao|mgxl|wlive)\/?\?id=([A-Za-z0-9_-]{1,128})/i.exec(path);
        if (typeMatch) channels.push({ type: typeMatch[1].toLowerCase(), id: typeMatch[2], path: path, name: clean(cm[3]) });
      }
      const order = { wen: 0, pao: 1, mgxl: 2, wlive: 3 };
      channels.sort(function (a, b) { return order[a.type] - order[b.type]; });
      host.log('足球直播赛事线路页：' + JSON.stringify({ host: h, steamId: info.id, pageLength: html.length, channels: channels.length, types: channels.map(function (c) { return c.type; }) }));
      for (let ci = 0; ci < channels.length; ci++) {
        const resolvedChannel = await resolveSportsTeam('https://' + h + channels[ci].path);
        if (resolvedChannel) return resolvedChannel;
      }
      continue;
    }
    const match = /encodedStr\s*=\s*(['"])([A-Za-z0-9+/_=-]{24,})\1/i.exec(html);
    if (!match) {
      host.log('足球直播播放器诊断：' + JSON.stringify({
        type: info.type, host: h, pageLength: html.length,
        encodedStrFound: false, pageTitle: (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [,''])[1].slice(0,80)
      }));
      continue;
    }
    let decoded = '';
    try { decoded = xxteaDecryptBase64(match[2]); }
    catch (e) {
      host.log('足球直播播放器解密失败：' + JSON.stringify({
        type: info.type, host: h, encodedLength: match[2].length,
        error: clean(e && e.message ? e.message : e).slice(0,100)
      }));
      continue;
    }
    let media = '';
    try {
      const json = JSON.parse(decoded);
      if (json && typeof json.url === 'string') media = json.url;
    } catch (_) {}
    if (!media) {
      const normalized = decoded.replace(/\\\//g, '/');
      const urls = normalized.match(/https?:\/\/[^"'\\s<>]+/ig) || [];
      for (let j = 0; j < urls.length; j++) {
        const candidate = urls[j].replace(/[),;]+$/g, '');
        if (/\.m3u8(?:[?#]|$)/i.test(candidate)) { media = candidate; break; }
      }
    }
    host.log('足球直播播放器解析：' + JSON.stringify({
      type: info.type, host: h, encodedLength: match[2].length,
      decodedLength: decoded.length, mediaFound: !!media,
      mediaShape: media ? safeUrlShape(media) : null
    }));
    if (media) return { url: media, referer: pageOrigin + '/' };
  }
  if (lastStatus) host.log('足球直播播放器备用域请求诊断：' + lastStatus);
  return null;
}


// jrs 赛程里的 `getPlayUrl("line1", "<steamId>")` 对应 sportsteam 赛事页：
// `/play/steam<steamId>.html` 返回全部直播线路（含 mgxl/wlive/wen/pao），复用上面的解析器。
const JRS_PLAYER_BASES = ['https://play.sportsteam356.com', 'https://m.sportsteam53.com',
  'http://play.sportsteam368.com', 'http://m.jw1104.com'];

function validMatchId(id) {
  const value = clean(id);
  if (!/^\d{1,12}$/.test(value)) fail('E_PARSE', '比赛编号无效');
  return value;
}
function queryParameter(rawUrl, wanted) {
  const match = /\?([^#]*)/.exec(clean(rawUrl));
  if (!match) return '';
  const parts = match[1].split('&');
  for (let i = 0; i < parts.length; i++) {
    const eq = parts[i].indexOf('=');
    if (eq < 0) continue;
    let key = parts[i].slice(0, eq), value = parts[i].slice(eq + 1);
    try { key = decodeURIComponent(key.replace(/\+/g, '%20')); } catch (_) {}
    if (key.toLowerCase() !== wanted.toLowerCase()) continue;
    for (let pass = 0; pass < 3; pass++) {
      let decoded = value;
      try { decoded = decodeURIComponent(value.replace(/\+/g, '%20')); } catch (_) {}
      if (decoded === value) break;
      value = decoded;
    }
    return value;
  }
  return '';
}
function extract88PlayerMedia(rawUrl) {
  const raw = clean(rawUrl), h = hostOf(raw);
  if (!(h === '88player.top' || h.endsWith('.88player.top'))) return '';
  const direct = queryParameter(raw, 'url') || queryParameter(raw, 'src');
  if (direct) return direct;
  const embed = queryParameter(raw, 'embed');
  if (embed) {
    try { return decodeBase64Utf8(embed); } catch (_) {}
  }
  return '';
}
function isPotentiallyPlayableLink(rawUrl) {
  const raw = clean(rawUrl);
  if (!raw) return false;
  if (/^https?:\/\//i.test(raw) && /\.m3u8(?:[?#]|$)/i.test(raw)) {
    return isAllowedMediaHost(hostOf(raw));
  }
  if (playerPageInfo(raw)) return true;
  // 88player 的包装地址路径并不固定，按 URL 参数识别，而不是只认 /m3u8.html。
  const wrapped = extract88PlayerMedia(raw);
  return !!wrapped && /^https?:\/\//i.test(wrapped) &&
    /\.m3u8(?:[?#]|$)/i.test(wrapped) && isAllowedMediaHost(hostOf(wrapped));
}


function parsePlayPageLinks(html) {
  const source = String(html || '').replace(/\\\//g, '/').replace(/\u0026/gi, '&');
  const found = [];
  function add(raw, name) {
    let url = decodeHTML(String(raw || '')).trim();
    url = url.replace(/^['"\s]+|['"\s]+$/g, '').replace(/\\\//g, '/');
    if (!url || !isPotentiallyPlayableLink(url)) return;
    found.push({ name: clean(name), url: url });
  }
  // 优先读取页面元素上明确标注的播放地址及线路名称。
  const tags = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
  let tag;
  while ((tag = tags.exec(source)) !== null) {
    const attrs = tag[2], values = Object.create(null);
    const attrRe = /\b([a-z0-9_:-]+)\s*=\s*(['"])([\s\S]*?)\2/gi;
    let attr;
    while ((attr = attrRe.exec(attrs)) !== null) values[attr[1].toLowerCase()] = attr[3];
    const name = values['data-name'] || values['data-title'] || values.title ||
      values['aria-label'] || '';
    ['href','src','data-url','data-src','data-href','data-play','url','playurl'].forEach(function (key) {
      if (values[key]) add(values[key], name);
    });
  }
  // 部分版本把线路 URL 放在内联配置中；只提取明确受支持的播放入口。
  const urlRe = /https?:\/\/[^"'<>\s]+/gi;
  let match;
  while ((match = urlRe.exec(source)) !== null) add(match[0], '');
  const deduped = [], seen = Object.create(null);
  found.forEach(function (item) {
    const key = item.url.replace(/&amp;/gi, '&').trim();
    if (seen[key]) return;
    seen[key] = true;
    item.name = item.name || ('网页线路 ' + (deduped.length + 1));
    deduped.push(item);
  });
  return deduped;
}
function stableLineFingerprint(item) {
  const url = clean(item && item.url).replace(/&amp;/gi, '&');
  if (!url) return '';
  function hash(seed) {
    let h = seed >>> 0;
    for (let i = 0; i < url.length; i++) {
      h ^= url.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }
  return hash(2166136261) + hash(2246822519);
}
function lineEpisodeId(matchId, item) {
  const fingerprint = stableLineFingerprint(item);
  if (!fingerprint) fail('E_PARSE', '直播线路缺少有效地址');
  return validMatchId(matchId) + '::h' + fingerprint;
}
async function sourceLinks(matchId) {
  const id = validMatchId(matchId), now = Date.now();
  const cached = sourceLinksCache[id];
  if (cached && now - cached.at < SOURCE_LINK_CACHE_MS) return cached.items;
  if (sourceLinksInflight[id]) return sourceLinksInflight[id];
  const task = (async function () {
    const playUrl = ORIGIN + '/live/' + id + '/play';
    // 两个公开入口独立请求：任一接口异常都不能阻断另一入口返回的线路。
    const results = await Promise.all([
      requestText(ORIGIN + '/live/' + id + '/source', playUrl).then(function (raw) {
        try { return { kind: 'source-api', items: parseSourceList(raw) }; }
        catch (e) { return { kind: 'source-api', items: [], error: clean(e && e.message ? e.message : e) }; }
      }).catch(function (e) {
        return { kind: 'source-api', items: [], error: clean(e && e.message ? e.message : e) };
      }),
      requestText(playUrl, ORIGIN + '/').then(function (html) {
        return { kind: 'play-page', items: parsePlayPageLinks(html) };
      }).catch(function (e) {
        return { kind: 'play-page', items: [], error: clean(e && e.message ? e.message : e) };
      })
    ]);
    const merged = [], seen = Object.create(null);
    results.forEach(function (result) {
      result.items.forEach(function (item) {
        const url = clean(item && item.url);
        if (!url) return;
        const key = url.replace(/&amp;/gi, '&').trim();
        if (seen[key]) return;
        seen[key] = true;
        merged.push({ name: clean(item.name) || ('线路 ' + (merged.length + 1)), url: url });
      });
    });
    host.log('足球直播双通道线路发现：' + JSON.stringify({
      matchId: id,
      sourceApiCount: results[0].items.length,
      playPageCount: results[1].items.length,
      mergedCount: merged.length,
      sourceApiError: results[0].error || '',
      playPageError: results[1].error || ''
    }));
    if (!merged.length) fail('E_NOT_FOUND', '这场比赛暂时没有发现可识别的公开直播线路');
    sourceLinksCache[id] = { at: Date.now(), items: merged };
    const keys = Object.keys(sourceLinksCache);
    if (keys.length > 80) {
      keys.sort(function (a, b) { return sourceLinksCache[a].at - sourceLinksCache[b].at; });
      for (let i = 0; i < keys.length - 80; i++) delete sourceLinksCache[keys[i]];
    }
    return merged;
  })();
  sourceLinksInflight[id] = task;
  try { return await task; }
  finally { delete sourceLinksInflight[id]; }
}

async function get88Index(force) {
  if(!force && Date.now()-indexCache.at<60000 && indexCache.items.length) return indexCache.items;
  if(indexTask) return indexTask;
  indexTask=(async function(){
    const home=await requestText(ORIGIN+"/",ORIGIN+"/");
    const merged=parseMatches(home);
    const paths=discoverFootballLeaguePaths(home);
    let failed=0;
    for(let i=0;i<paths.length;i+=5){
      const batch=paths.slice(i,i+5);
      const pages=await Promise.all(batch.map(async function(entry){
        try{return parseMatches(await requestText(ORIGIN+entry.path,ORIGIN+"/"),entry.name,true);}
        catch(e){failed++;host.log("[88] 联赛页失败 "+entry.name+": "+clean(e&&e.message?e.message:e));return [];}
      }));
      pages.forEach(function(items){merged.push.apply(merged,items);});
    }
    const byId=Object.create(null),items=[];
    merged.forEach(function(m){if(!m||!/^\\d{1,12}$/.test(clean(m.id)))return;if(!byId[m.id]){byId[m.id]=m;items.push(m);}});
    indexCache={at:Date.now(),items:items};
    host.log("[88] 赛事索引 "+JSON.stringify({home:parseMatches(home).length,leaguePages:paths.length,failed:failed,total:items.length}));
    return items;
  })();
  try{return await indexTask;}finally{indexTask=null;}
}
function normalized(v){return clean(v).toLowerCase().replace(/\\b(fc|cf|sc|afc|club|football club)\\b/g,"").replace(/[^a-z0-9\\u4e00-\\u9fff]/g,"");}
function teamEqual(a,b){const x=normalized(a),y=normalized(b);return !!x&&!!y&&(x===y||(x.length>=4&&y.indexOf(x)>=0)||(y.length>=4&&x.indexOf(y)>=0));}
function kickoffMinutes(v){const m=/^(\\d{1,2}):(\\d{2})$/.exec(clean(v));return m?+m[1]*60 + +m[2]:null;}
function scoreMatch(espn,source){
  const eh=espn.home&&typeof espn.home==="object"?espn.home.name:espn.home;
  const ea=espn.away&&typeof espn.away==="object"?espn.away.name:espn.away;
  const direct=teamEqual(eh,source.home)&&teamEqual(ea,source.away);
  const reverse=teamEqual(eh,source.away)&&teamEqual(ea,source.home);
  const one=teamEqual(eh,source.home)||teamEqual(eh,source.away)||teamEqual(ea,source.home)||teamEqual(ea,source.away);
  let team=direct||reverse?100:one?48:0,date=0,time=0;
  const d=/^(\\d{4})-(\\d{2})-(\\d{2})/.exec(clean(espn.date||espn.matchDate));
  const sd=/^(\\d{4})-(\\d{2})-(\\d{2})/.exec(clean(source.date));
  if(d&&sd&&d[1]===sd[1]&&d[2]===sd[2]&&d[3]===sd[3])date=24;
  const a=kickoffMinutes(espn.kickoff),b=kickoffMinutes(source.kickoff);
  if(a!==null&&b!==null){const delta=Math.min(Math.abs(a-b),1440-Math.abs(a-b));if(delta<=15)time=24;else if(delta<=45)time=10;}
  const league=clean(espn.league).toLowerCase()&&clean(source.league).toLowerCase()&&
    (clean(espn.league).toLowerCase()===clean(source.league).toLowerCase())?8:0;
  return {source:source,score:team+date+time+league,team:team,date:date,time:time,league:league};
}
function matchEvent(args){
  const espn=args.espnMatch||{},items=Array.isArray(args.matches)?args.matches:[];
  const ranked=items.map(function(x){return scoreMatch(espn,x);}).filter(function(x){return x.score>0;}).sort(function(a,b){return b.score-a.score;});
  if(!ranked.length)return {matched:false,reason:"no-candidate"};
  const best=ranked[0],second=ranked[1];
  // Date, kickoff or one team can seed a candidate. Ambiguous candidates are rejected, never guessed.
  if(best.score<24||(second&&best.score-second.score<18))return {matched:false,reason:"ambiguous-or-weak",candidateCount:ranked.length};
  if(best.team===0 && second && best.score-second.score<30)return {matched:false,reason:"date-time-collision"};
  selected[String(best.source.id)]=best.source;
  return {matched:true,eventId:String(best.source.id),confidence:best.score};
}
async function getChannels(args){
  const id=clean(args.eventId), source=selected[id] || (await get88Index(false)).find(function(x){return String(x.id)===id;});
  if(!source)return {lines:[]};
  const links=await sourceLinks(id);
  const channels=links.map(function(x,i){return {id:String(i)+"|"+encodeURIComponent(x.url),name:clean(x.name)||("线路 "+(i+1))};});
  selected[id]=source;
  return {title:source.home+" vs "+source.away,lines:channels.length?[{id:"88-main",name:"88看球线路",channels:channels}]:[]};
}
function allowedMedia(url){
  try{const u=new URL(url),h=u.hostname.toLowerCase();return u.protocol==="https:"&&MEDIA_DOMAINS.some(function(d){return h===d||h.endsWith("."+d);})&&/\\.m3u8(?:[?#]|$)/i.test(url);}catch(_){return false;}
}
async function resolve(args){
  const id=clean(args.eventId),parts=clean(args.channelId).split("|"),index=Number(parts[0]);
  if(!Number.isInteger(index)||!parts[1])throw new Error("88 频道标识无效");
  const links=await sourceLinks(id);
  let originalURL="";
  try{originalURL=decodeURIComponent(parts.slice(1).join("|"));}catch(_){throw new Error("88 频道地址编码无效");}
  const item=links.find(function(x){return clean(x.url)===clean(originalURL);});
  if(!item)throw new Error("88 线路已变化，请刷新频道列表");
  const result=await hlsFromLink(item.url);
  if(!result||!allowedMedia(result.url))throw new Error("88 线路未解析到已授权的 HTTPS HLS 媒体地址");
  return {streams:[{name:item.name||"88看球",url:result.url,format:"hls",headers:{Referer:result.referer||ORIGIN+"/"}}]};
}
async function getMatches(args){
  const items=await get88Index(false);
  return {matches:items.map(function(x){return {id:String(x.id),league:x.league,date:x.date,kickoff:x.kickoff,home:x.home,away:x.away,status:x.status};})};
}
async function getStatus(){
  try{const items=await get88Index(false);return {status:"ok",available:items.length>0,ok:items.length>0,message:"88看球赛事 "+items.length+" 场"};}
  catch(e){return {status:"error",available:false,ok:false,message:clean(e&&e.message?e.message:e)};}
}
