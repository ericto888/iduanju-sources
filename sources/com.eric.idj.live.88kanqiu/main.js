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
function teamEqual(a,b){return sameTeamName(a,b);}
const x=normalized(a),y=normalized(b);return !!x&&!!y&&(x===y||(x.length>=4&&y.indexOf(x)>=0)||(y.length>=4&&x.indexOf(y)>=0));}
}
// 统一球队字典：展示和 88 看球赛事匹配共用同一份标准名称。
const TEAM_CHINESE_NAMES = {
  arsenal:'阿森纳',astonvilla:'阿斯顿维拉',bournemouth:'伯恩茅斯',brentford:'布伦特福德',
  brighton:'布莱顿',brightonandhovealbion:'布莱顿',burnley:'伯恩利',chelsea:'切尔西',
  crystalpalace:'水晶宫',everton:'埃弗顿',fulham:'富勒姆',leedsunited:'利兹联',
  liverpool:'利物浦',manchestercity:'曼城',manchesterunited:'曼联',
  newcastleunited:'纽卡斯尔联',nottinghamforest:'诺丁汉森林',sunderland:'桑德兰',
  tottenhamhotspur:'托特纳姆热刺',westhamunited:'西汉姆联',wolves:'狼队',
  wolverhamptonwanderers:'狼队',ipswichtown:'伊普斯维奇',leicestercity:'莱斯特城',
  barcelona:'巴塞罗那',realmadrid:'皇家马德里',atleticomadrid:'马德里竞技',elche:'埃尔切',
  girona:'赫罗纳',sevilla:'塞维利亚',valencia:'瓦伦西亚',villarreal:'比利亚雷亚尔',
  realbetis:'皇家贝蒂斯',athleticclub:'毕尔巴鄂竞技',realsociedad:'皇家社会',
  osasuna:'奥萨苏纳',celtavigo:'塞尔塔',getafe:'赫塔费',mallorca:'马略卡',
  espanyol:'西班牙人',alaves:'阿拉维斯',rayovallecano:'巴列卡诺',
  laspalmas:'拉斯帕尔马斯',valladolid:'巴拉多利德',leganes:'莱加内斯',
  bayernmunich:'拜仁慕尼黑',bayern:'拜仁慕尼黑',borussiadortmund:'多特蒙德',
  dortmund:'多特蒙德',rbleipzig:'莱比锡',bayerleverkusen:'勒沃库森',
  leverkusen:'勒沃库森',eintrachtfrankfurt:'法兰克福',stuttgart:'斯图加特',
  hoffenheim:'霍芬海姆',wolfsburg:'沃尔夫斯堡',freiburg:'弗赖堡',mainz:'美因茨',
  augsburg:'奥格斯堡',werderbremen:'云达不来梅',unionberlin:'柏林联合',
  borussiamonchengladbach:'门兴格拉德巴赫',schalke04:'沙尔克04',hamburg:'汉堡',
  juventus:'尤文图斯',inter:'国际米兰',intermilan:'国际米兰',milan:'AC米兰',
  acmilan:'AC米兰',napoli:'那不勒斯',roma:'罗马',lazio:'拉齐奥',
  atalanta:'亚特兰大',fiorentina:'佛罗伦萨',bologna:'博洛尼亚',torino:'都灵',
  udinese:'乌迪内斯',genoa:'热那亚',cagliari:'卡利亚里',lecce:'莱切',
  sassuolo:'萨索洛',parma:'帕尔马',como:'科莫',empoli:'恩波利',venezia:'威尼斯',
  parissaintgermain:'巴黎圣日耳曼',psg:'巴黎圣日耳曼',marseille:'马赛',
  lyon:'里昂',monaco:'摩纳哥',lille:'里尔',rennes:'雷恩',nice:'尼斯',
  lens:'朗斯',strasbourg:'斯特拉斯堡',toulouse:'图卢兹',nantes:'南特',
  reims:'兰斯',montpellier:'蒙彼利埃',brest:'布雷斯特',lorient:'洛里昂',
  saintetienne:'圣埃蒂安',ajax:'阿贾克斯',psv:'埃因霍温',psveindhoven:'埃因霍温',
  feyenoord:'费耶诺德',twente:'特温特',azalkmaar:'阿尔克马尔',
  benfica:'本菲卡',porto:'波尔图',sportingcp:'葡萄牙体育',
  celtic:'凯尔特人',rangers:'格拉斯哥流浪者',
  norwichcity:'诺维奇',middlesbrough:'米德尔斯堡',sheffieldunited:'谢菲尔德联',
  sheffieldwednesday:'谢菲尔德星期三',westbromwichalbion:'西布朗',
  stokecity:'斯托克城',blackburnrovers:'布莱克本',queensparkrangers:'女王公园巡游者',
  watford:'沃特福德',derbycounty:'德比郡',portsmouth:'朴茨茅斯',swansea:'斯旺西',
  cardiffcity:'卡迪夫城',bristolcity:'布里斯托尔城',millwall:'米尔沃尔',
  prestonnorthend:'普雷斯顿',oxfordunited:'牛津联',lutontown:'卢顿',
  coventrycity:'考文垂',hullcity:'赫尔城',
  intermiami:'迈阿密国际',losangelesfc:'洛杉矶FC',losangelesgalaxy:'洛杉矶银河',
  stlouiscity:'圣路易斯城',
  nagoyagrampus:'名古屋鲸八',avispafukuoka:'福冈黄蜂',
  seattlesounders:'西雅图海湾人',atlantaunited:'亚特兰大联',
  newyorkcityfc:'纽约城',newyorkredbulls:'纽约红牛'
};
const TEAM_MATCH_ALIASES = {
  'staderennais':'rennes','rennes':'rennes','雷恩':'rennes',
  'toulousefc':'toulouse','toulouse':'toulouse','图卢兹':'toulouse',
  '曼联':'manchesterunited','曼彻斯特联':'manchesterunited','manutd':'manchesterunited',
  '曼城':'manchestercity','曼彻斯特城':'manchestercity','mancity':'manchestercity',
  '利兹':'leedsunited','利兹联':'leedsunited','leeds':'leedsunited',
  '伊普斯维奇':'ipswichtown','伊普斯维奇镇':'ipswichtown','ipswich':'ipswichtown',
  '布莱顿霍夫阿尔比恩':'brighton','brightonhovealbion':'brighton',
  'brightonandhovealbion':'brighton',
  '纽卡斯尔':'newcastleunited','纽卡斯尔联':'newcastleunited','newcastle':'newcastleunited',
  '热刺':'tottenhamhotspur','托特纳姆热刺':'tottenhamhotspur','tottenham':'tottenhamhotspur',
  'spurs':'tottenhamhotspur','赫尔':'hullcity','赫尔城':'hullcity','hull':'hullcity',
  '诺丁汉森林':'nottinghamforest','nottmforest':'nottinghamforest',
  '巴黎':'parissaintgermain','国米':'inter','国际米兰':'inter','intermilan':'inter',
  'lafc':'losangelesfc','losangeles':'losangelesfc','losangelesfootballclub':'losangelesfc','洛杉矶':'losangelesfc',
  'stlcity':'stlouiscity','saintlouiscity':'stlouiscity','圣路易斯城':'stlouiscity',
  'ac米兰':'milan','acmilan':'milan','皇马':'realmadrid','巴萨':'barcelona',
  '马竞':'atleticomadrid','atleticodemadrid':'atleticomadrid','毕尔巴鄂':'athleticclub','狼队':'wolves',
  'wolverhamptonwanderers':'wolves','拜仁':'bayernmunich','多特':'borussiadortmund',
  '莱比锡红牛':'rbleipzig','葡萄牙体育':'sportingcp','迈阿密国际':'intermiami',
  '色格拉布鲁日':'cerclebrugge','cerclebruggeksv':'cerclebrugge',
  '梅赫伦':'mechelen','kvmechelen':'mechelen','mechelen':'mechelen',
  'machidazelvia':'machidazelvia','町田泽维亚':'machidazelvia','町田泽維亞':'machidazelvia','町田泽维亚队':'machidazelvia',
  'tokyoverdy1969':'tokyoverdy','tokyoverdy':'tokyoverdy','东京绿茵':'tokyoverdy','東京綠茵':'tokyoverdy','东京verdy':'tokyoverdy',
  '皇家安特卫普':'royalantwerp','royalantwerpfc':'royalantwerp',
  '圣吉罗斯联合':'unionsg','unionstgilloise':'unionsg'
};
// 常见 ESPN 英文简称、当地语言拼写及中文简称统一到同一球队键。
Object.assign(TEAM_MATCH_ALIASES, {
  manunited:'manchesterunited', manchesterutd:'manchesterunited',
  manchesterunitedfc:'manchesterunited', manchesterunitedfootballclub:'manchesterunited',
  mancity:'manchestercity', manchestercityfc:'manchestercity',
  newcastleutd:'newcastleunited', newcastleunitedfc:'newcastleunited',
  spursfc:'tottenhamhotspur', tottenhamhotspurfc:'tottenhamhotspur',
  westham:'westhamunited', westhamfc:'westhamunited',
  wolvesfc:'wolves', wolverhampton:'wolves',
  brightonhove:'brighton', brightonandhove:'brighton',
  nottingham:'nottinghamforest', forest:'nottinghamforest',
  psg:'parissaintgermain', parissg:'parissaintgermain', parisfc:'parisfc',
  intermilano:'inter', internazionale:'inter', fcinter:'inter',
  bayernmuenchen:'bayernmunich', bayernmunchen:'bayernmunich',
  bvb:'borussiadortmund',
  athleticbilbao:'athleticclub', athleticdebilbao:'athleticclub',
  atletico:'atleticomadrid',
  sportinglisbon:'sportingcp', sportingclubeportugal:'sportingcp',
  ajaxamsterdam:'ajax', afcajax:'ajax',
  nycfc:'newyorkcityfc', newyorkcity:'newyorkcityfc',
  nyredbulls:'newyorkredbulls', newyorkredbull:'newyorkredbulls',
  saintlouiscity:'stlouiscity',
  // Japanese J1 club names: ESPN English names ↔ 88 看球 Chinese display names.
  nagoyagrampus:'nagoyagrampus','nagoyagrampuseight':'nagoyagrampus',
  '名古屋鲸八':'nagoyagrampus','名古屋鲸鱼':'nagoyagrampus','名古屋鲸':'nagoyagrampus',
  avispafukuoka:'avispafukuoka','avispa':'avispafukuoka',
  machidazelvia:'machidazelvia', machida:'machidazelvia',
  tokyoverdy1969:'tokyoverdy', tokyoverdy:'tokyoverdy',
  '福冈黄蜂':'avispafukuoka','福岡黃蜂':'avispafukuoka'
});
// 成年男子国家队名称注册表：以国家/地区队为独立 canonical key。
// 不把女足、U 系列、奥运队名称折叠到成年男足；这些名称保留各自 token。
const NATIONAL_TEAM_CHINESE_NAMES = {
  afghanistan:'阿富汗',albania:'阿尔巴尼亚',algeria:'阿尔及利亚',americansamoa:'美属萨摩亚',
  andorra:'安道尔',angola:'安哥拉',anguilla:'安圭拉',antiguaandbarbuda:'安提瓜和巴布达',
  argentina:'阿根廷',armenia:'亚美尼亚',aruba:'阿鲁巴',australia:'澳大利亚',austria:'奥地利',
  azerbaijan:'阿塞拜疆',bahamas:'巴哈马',bahrain:'巴林',bangladesh:'孟加拉国',barbados:'巴巴多斯',
  belarus:'白俄罗斯',belgium:'比利时',belize:'伯利兹',benin:'贝宁',bermuda:'百慕大',bhutan:'不丹',
  bolivia:'玻利维亚',bonaire:'博奈尔',bosniaandherzegovina:'波黑',botswana:'博茨瓦纳',brazil:'巴西',
  britishvirginislands:'英属维尔京群岛',brunei:'文莱',bulgaria:'保加利亚',burkinafaso:'布基纳法索',
  burundi:'布隆迪',cambodia:'柬埔寨',cameroon:'喀麦隆',canada:'加拿大',capeverde:'佛得角',
  caymanislands:'开曼群岛',centralafricanrepublic:'中非',chad:'乍得',chile:'智利',china:'中国',
  chinesetaipei:'中国台北',colombia:'哥伦比亚',comoros:'科摩罗',congo:'刚果',cookislands:'库克群岛',
  costarica:'哥斯达黎加',croatia:'克罗地亚',cuba:'古巴',curacao:'库拉索',cyprus:'塞浦路斯',
  czechia:'捷克',czechrepublic:'捷克',denmark:'丹麦',djibouti:'吉布提',dominica:'多米尼克',
  dominicanrepublic:'多米尼加',drcongo:'刚果民主共和国',ecuador:'厄瓜多尔',egypt:'埃及',
  elsalvador:'萨尔瓦多',england:'英格兰',equatorialguinea:'赤道几内亚',eritrea:'厄立特里亚',
  estonia:'爱沙尼亚',eswatini:'斯威士兰',ethiopia:'埃塞俄比亚',faroeislands:'法罗群岛',
  fiji:'斐济',finland:'芬兰',france:'法国',frenchguiana:'法属圭亚那',gabon:'加蓬',gambia:'冈比亚',
  georgia:'格鲁吉亚',germany:'德国',ghana:'加纳',gibraltar:'直布罗陀',greece:'希腊',grenada:'格林纳达',
  guadeloupe:'瓜德罗普',guam:'关岛',guatemala:'危地马拉',guinea:'几内亚',guineabissau:'几内亚比绍',
  guyana:'圭亚那',haiti:'海地',honduras:'洪都拉斯',hongkong:'中国香港',hungary:'匈牙利',
  iceland:'冰岛',india:'印度',indonesia:'印度尼西亚',iran:'伊朗',iraq:'伊拉克',ireland:'爱尔兰',
  israel:'以色列',italy:'意大利',ivorycoast:'科特迪瓦',jamaica:'牙买加',japan:'日本',jordan:'约旦',
  kazakhstan:'哈萨克斯坦',kenya:'肯尼亚',kosovo:'科索沃',kuwait:'科威特',kyrgyzstan:'吉尔吉斯斯坦',
  laos:'老挝',latvia:'拉脱维亚',lebanon:'黎巴嫩',lesotho:'莱索托',liberia:'利比里亚',libya:'利比亚',
  liechtenstein:'列支敦士登',lithuania:'立陶宛',luxembourg:'卢森堡',macau:'中国澳门',madagascar:'马达加斯加',
  malawi:'马拉维',malaysia:'马来西亚',maldives:'马尔代夫',mali:'马里',malta:'马耳他',
  martinique:'马提尼克',mauritania:'毛里塔尼亚',mauritius:'毛里求斯',mexico:'墨西哥',moldova:'摩尔多瓦',
  mongolia:'蒙古',montenegro:'黑山',montserrat:'蒙特塞拉特',morocco:'摩洛哥',mozambique:'莫桑比克',
  myanmar:'缅甸',namibia:'纳米比亚',nepal:'尼泊尔',netherlands:'荷兰',newcaledonia:'新喀里多尼亚',
  newzealand:'新西兰',nicaragua:'尼加拉瓜',niger:'尼日尔',nigeria:'尼日利亚',northkorea:'朝鲜',
  northmacedonia:'北马其顿',northernireland:'北爱尔兰',norway:'挪威',oman:'阿曼',pakistan:'巴基斯坦',
  palestine:'巴勒斯坦',panama:'巴拿马',papuanewguinea:'巴布亚新几内亚',paraguay:'巴拉圭',
  peru:'秘鲁',philippines:'菲律宾',poland:'波兰',portugal:'葡萄牙',puertorico:'波多黎各',
  qatar:'卡塔尔',romania:'罗马尼亚',russia:'俄罗斯',rwanda:'卢旺达',samoa:'萨摩亚',
  sanmarino:'圣马力诺',saotomeandprincipe:'圣多美和普林西比',saudiarabia:'沙特阿拉伯',
  scotland:'苏格兰',senegal:'塞内加尔',serbia:'塞尔维亚',seychelles:'塞舌尔',sierraleone:'塞拉利昂',
  singapore:'新加坡',sintmaarten:'荷属圣马丁',slovakia:'斯洛伐克',slovenia:'斯洛文尼亚',
  solomonislands:'所罗门群岛',somalia:'索马里',southafrica:'南非',southkorea:'韩国',
  southsudan:'南苏丹',spain:'西班牙',srilanka:'斯里兰卡',stkittsandnevis:'圣基茨和尼维斯',
  stlucia:'圣卢西亚',stvincentandthegrenadines:'圣文森特和格林纳丁斯',sudan:'苏丹',
  suriname:'苏里南',sweden:'瑞典',switzerland:'瑞士',syria:'叙利亚',tahiti:'塔希提',
  tajikistan:'塔吉克斯坦',tanzania:'坦桑尼亚',thailand:'泰国',timorleste:'东帝汶',togo:'多哥',
  tonga:'汤加',trinidadandtobago:'特立尼达和多巴哥',tunisia:'突尼斯',turkey:'土耳其',
  turkmenistan:'土库曼斯坦',turksandcaicos:'特克斯和凯科斯群岛',uganda:'乌干达',
  ukraine:'乌克兰',unitedarabemirates:'阿联酋',unitedstates:'美国',uruguay:'乌拉圭',
  usvirginislands:'美属维尔京群岛',uzbekistan:'乌兹别克斯坦',vanuatu:'瓦努阿图',
  venezuela:'委内瑞拉',vietnam:'越南',wales:'威尔士',yemen:'也门',zambia:'赞比亚',zimbabwe:'津巴布韦'
};
Object.assign(TEAM_CHINESE_NAMES, NATIONAL_TEAM_CHINESE_NAMES);
// 中超俱乐部名称同时用于标准化匹配与赛事卡片中文展示。
Object.assign(TEAM_CHINESE_NAMES, {
  shanghaiport:'上海海港',shanghaishenhua:'上海申花',shandongtaishan:'山东泰山',
  chengdurongcheng:'成都蓉城',beijingguoan:'北京国安',tianjinjinmentiger:'天津津门虎',
  zhejiangfc:'浙江队',henanfc:'河南队',qingdaohainiu:'青岛海牛',
  qingdaowestcoast:'青岛西海岸',yunnanyukun:'云南玉昆',dalianyingbo:'大连英博',
  chongqingtonglianglong:'重庆铜梁龙',shenzhenpengcity:'深圳新鹏城',
  wuhantownsthree:'武汉三镇',meizhouhakka:'梅州客家'
});
Object.assign(TEAM_MATCH_ALIASES, {
  '阿根廷':'argentina','巴西':'brazil','英格兰':'england','法国':'france','德国':'germany',
  '西班牙':'spain','葡萄牙':'portugal','意大利':'italy','荷兰':'netherlands','比利时':'belgium',
  '日本':'japan','韩国':'southkorea','南韩':'southkorea','朝鲜':'northkorea','中国':'china',
  '中国国家队':'china','中国男足':'china','国足':'china','中国队':'china','chinapr':'china','prchina':'china','chinafootballteam':'china','中国台北':'chinesetaipei',
  '中国香港':'hongkong','中国澳门':'macau','美国':'unitedstates','美国队':'unitedstates',
  'usa':'unitedstates','usmnt':'unitedstates','unitedstatesmnt':'unitedstates',
  '韩国队':'southkorea','korearepublic':'southkorea','republicofkorea':'southkorea',
  'iran':'iran','ir':'iran','iriran':'iran','koreadpr':'northkorea','koreademocraticpeoplesrepublic':'northkorea','congodr':'drcongo','democraticrepublicofcongo':'drcongo','cotedivoire':'ivorycoast',cotedivoire:'ivorycoast',
  'drcongo':'drcongo','congodemocraticrepublic':'drcongo','congokinshasa':'drcongo',
  'congobrazzaville':'congo','uae':'unitedarabemirates','unitedarabemirates':'unitedarabemirates',
  'turkiye':'turkey','czechrepublic':'czechia','ivorycoast':'ivorycoast',
  'republicofireland':'ireland','irelandrepublic':'ireland','northernireland':'northernireland',
  'bosnia':'bosniaandherzegovina','bosniaherzegovina':'bosniaandherzegovina',
  'capeverdeislands':'capeverde','cabo verde':'capeverde','curacao':'curacao',
  'fyrom':'northmacedonia','macedonia':'northmacedonia','swaziland':'eswatini',
  'burma':'myanmar','easttimor':'timorleste','holland':'netherlands',
  'scotland':'scotland','wales':'wales','eng':'england','arg':'argentina','bra':'brazil',
  'fra':'france','ger':'germany','esp':'spain','ita':'italy','por':'portugal','ned':'netherlands',
  'bel':'belgium','jpn':'japan','kor':'southkorea','chn':'china','usa':'unitedstates',
  // 2026 中超常见 ESPN/88 名称写法。
  '上海海港':'shanghaiport','上海上港':'shanghaiport','shanghaiport':'shanghaiport',
  '上海申花':'shanghaishenhua','shanghaishenhua':'shanghaishenhua',
  '山东泰山':'shandongtaishan','shandongtaishan':'shandongtaishan',
  '成都蓉城':'chengdurongcheng','chengdurongcheng':'chengdurongcheng',
  '北京国安':'beijingguoan','beijingguoan':'beijingguoan',
  '天津津门虎':'tianjinjinmentiger','tianjinjinmentiger':'tianjinjinmentiger',
  '浙江队':'zhejiangfc','浙江':'zhejiangfc','zhejiang':'zhejiangfc','zhejiangfc':'zhejiangfc',
  '河南队':'henanfc','河南':'henanfc','henan':'henanfc','henanfc':'henanfc',
  '青岛海牛':'qingdaohainiu','qingdaohainiu':'qingdaohainiu',
  '青岛西海岸':'qingdaowestcoast','qingdaowestcoast':'qingdaowestcoast',
  '云南玉昆':'yunnanyukun','yunnanyukun':'yunnanyukun',
  '大连英博':'dalianyingbo','dalianyingbo':'dalianyingbo',
  '重庆铜梁龙':'chongqingtonglianglong','chongqingtonglianglong':'chongqingtonglianglong',
  '深圳新鹏城':'shenzhenpengcity','深圳鹏城':'shenzhenpengcity','shenzhenpengcity':'shenzhenpengcity',
  '武汉三镇':'wuhantownsthree','wuhantownsthree':'wuhantownsthree',
  '梅州客家':'meizhouhakka','meizhouhakka':'meizhouhakka'
});
// 2026/27 五大联赛升降级与新增一线队补全；保留历史常见队名以兼容跨赛季赛程。
Object.assign(TEAM_CHINESE_NAMES, {
  coventrycity:'考文垂',levante:'莱万特',malaga:'马拉加',racingsantander:'桑坦德竞技',
  deportivolacoruna:'拉科鲁尼亚',frosinone:'弗罗西诺内',monza:'蒙扎',venezia:'威尼斯',
  fckoln:'科隆',koln:'科隆',elversberg:'埃尔弗斯贝格',paderborn:'帕德博恩',
  angers:'昂热',auxerre:'欧塞尔',lehavre:'勒阿弗尔',lemans:'勒芒',
  parisfc:'巴黎FC',troyes:'特鲁瓦',parisfootballclub:'巴黎FC',
  liaoningtieren:'辽宁铁人'
});
Object.assign(TEAM_MATCH_ALIASES, {
  '考文垂':'coventrycity','coventry':'coventrycity','coventrycityfc':'coventrycity',
  '莱万特':'levante','levanteud':'levante',
  '马拉加':'malaga','malagacf':'malaga',
  '桑坦德竞技':'racingsantander','racingsantander':'racingsantander',
  '拉科鲁尼亚':'deportivolacoruna','deportivodelacoruna':'deportivolacoruna','deportivo':'deportivolacoruna',
  '弗罗西诺内':'frosinone','frosinonecalcio':'frosinone',
  '蒙扎':'monza','acmonza':'monza',
  '威尼斯':'venezia','veneziafc':'venezia',
  '科隆':'koln','fckoln':'koln','1fckoln':'koln','1koln':'koln','cologne':'koln',
  '埃尔弗斯贝格':'elversberg','svelversberg':'elversberg',
  'tsghoffenheim':'hoffenheim','bayer04leverkusen':'bayerleverkusen','sportfreiburg':'freiburg',
  'hamburger':'hamburg','1fsvmainz05':'mainz','fsvmainz05':'mainz','1unionberlin':'unionberlin',
  'stadebrestois29':'brest','losclille':'lille','olympiquelyonnais':'lyon',
  'olympiquedemarseille':'marseille','ogcnice':'nice','asmonaco':'monaco',
  'strasbourgalace':'strasbourg','stadrennais':'rennes',
  '帕德博恩':'paderborn','scpaderborn':'paderborn','paderborn07':'paderborn',
  '昂热':'angers','angerssco':'angers',
  '欧塞尔':'auxerre','ajauxerre':'auxerre',
  '勒阿弗尔':'lehavre','lehavreac':'lehavre',
  '勒芒':'lemans','lemansfc':'lemans',
  '巴黎FC':'parisfc','parisfootballclub':'parisfc',
  '特鲁瓦':'troyes','estactroyes':'troyes',
  '巴黎FC':'parisfc','parisfootballclub':'parisfc',
  '辽宁铁人':'liaoningtieren','liaoning':'liaoningtieren','liaoningtierenfc':'liaoningtieren'
});
const TEAM_CHINESE_TO_KEY = Object.create(null);
Object.keys(TEAM_CHINESE_NAMES).forEach(function (key) {
  const chinese = TEAM_CHINESE_NAMES[key];
  if (chinese && !TEAM_CHINESE_TO_KEY[chinese]) TEAM_CHINESE_TO_KEY[chinese] = key;
});
function normalizedTeamToken(value) {
  const raw = clean(value).toLowerCase();
  // Paris FC 与巴黎圣日耳曼是两家俱乐部；不要因 FC 后缀清理而合并。
  if (/^paris\s+(?:fc|football\s+club)$/.test(raw) || /^巴黎\s*fc$/.test(raw)) return 'parisfc';
  if (raw.normalize) return raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/\b(kvc|ksv|kv|sv|fk|bk|sk|nk|rc|krc|fc|cf|afc|sc|club|football|soccer|the)\b/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
  return raw.replace(/\b(kvc|ksv|kv|sv|fk|bk|sk|nk|rc|krc|fc|cf|afc|sc)\b/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}
// 2026/27 ESPN 五大联赛球队名 ↔ JRS 常见中文队名对照。
// canonical key 与 TEAM_CHINESE_NAMES 保持一致；仅登记明确的全称/别名，不做模糊包含匹配。
// ESPN 名称来源：eng.1 / esp.1 / ita.1 / ger.1 / fra.1；JRS 名称按站源赛程常见中文写法归一。
const FIVE_LEAGUE_TEAM_NAME_ALIASES = {
  // Premier League
  arsenal: ['Arsenal', '阿森纳'],
  astonvilla: ['Aston Villa', '阿斯顿维拉'],
  bournemouth: ['AFC Bournemouth', 'Bournemouth', '伯恩茅斯'],
  brentford: ['Brentford', '布伦特福德'],
  brighton: ['Brighton & Hove Albion', 'Brighton and Hove Albion', '布莱顿', '布莱顿霍夫阿尔比恩'],
  chelsea: ['Chelsea', '切尔西'],
  coventrycity: ['Coventry City', 'Coventry', '考文垂'],
  crystalpalace: ['Crystal Palace', '水晶宫'],
  everton: ['Everton', '埃弗顿'],
  fulham: ['Fulham', '富勒姆'],
  hullcity: ['Hull City', 'Hull', '赫尔城'],
  ipswichtown: ['Ipswich Town', 'Ipswich', '伊普斯维奇', '伊普斯维奇镇'],
  leedsunited: ['Leeds United', 'Leeds', '利兹', '利兹联'],
  liverpool: ['Liverpool', '利物浦'],
  manchestercity: ['Manchester City', 'Man City', 'Man. City', 'MCI', '曼城', '曼彻斯特城'],
  manchesterunited: ['Manchester United', 'Man United', 'Man Utd', '曼联', '曼彻斯特联'],
  newcastleunited: ['Newcastle United', 'Newcastle', 'Newcastle Utd', '纽卡斯尔', '纽卡斯尔联'],
  nottinghamforest: ['Nottingham Forest', 'Nottm Forest', 'Forest', '诺丁汉森林', '森林'],
  sunderland: ['Sunderland', '桑德兰'],
  tottenhamhotspur: ['Tottenham Hotspur', 'Tottenham', 'Spurs', '热刺', '托特纳姆热刺'],

  // La Liga
  alaves: ['Deportivo Alaves', 'Deportivo Alavés', 'Alaves', 'Alavés', '阿拉维斯'],
  athleticclub: ['Athletic Club', 'Athletic Bilbao', 'Athletic de Bilbao', '毕尔巴鄂', '毕尔巴鄂竞技'],
  atleticomadrid: ['Atletico Madrid', 'Atlético Madrid', 'Atletico de Madrid', 'Atlético de Madrid', '马竞', '马德里竞技'],
  osasuna: ['CA Osasuna', 'Osasuna', '奥萨苏纳'],
  celtavigo: ['Celta', 'Celta Vigo', 'RC Celta', '塞尔塔', '维戈塞尔塔'],
  elche: ['Elche CF', 'Elche', '埃尔切'],
  barcelona: ['FC Barcelona', 'Barcelona', 'Barça', '巴萨', '巴塞罗那'],
  getafe: ['Getafe CF', 'Getafe', '赫塔费', '赫塔菲'],
  levante: ['Levante UD', 'Levante', '莱万特'],
  malaga: ['Malaga CF', 'Málaga CF', 'Malaga', 'Málaga', '马拉加'],
  racingsantander: ['Racing Santander', 'Real Racing Club', 'R. Racing Club', '桑坦德竞技', '桑坦德'],
  rayovallecano: ['Rayo Vallecano', '巴列卡诺'],
  deportivolacoruna: ['Deportivo', 'Deportivo La Coruna', 'Deportivo La Coruña', 'Deportivo de La Coruna', 'RC Deportivo', '拉科鲁尼亚'],
  espanyol: ['RCD Espanyol', 'RCD Espanyol de Barcelona', 'Espanyol', '西班牙人'],
  realbetis: ['Real Betis', 'Betis', '皇家贝蒂斯', '贝蒂斯'],
  realmadrid: ['Real Madrid', '皇马', '皇家马德里'],
  realsociedad: ['Real Sociedad', '皇家社会'],
  sevilla: ['Sevilla FC', 'Sevilla', '塞维利亚'],
  valencia: ['Valencia CF', 'Valencia', '瓦伦西亚'],
  villarreal: ['Villarreal CF', 'Villarreal', '比利亚雷亚尔'],

  // Serie A
  milan: ['AC Milan', 'Milan', 'AC米兰', '米兰'],
  roma: ['AS Roma', 'Roma', '罗马'],
  atalanta: ['Atalanta BC', 'Atalanta', '亚特兰大'],
  bologna: ['Bologna FC 1909', 'Bologna', '博洛尼亚'],
  cagliari: ['Cagliari Calcio', 'Cagliari', '卡利亚里'],
  como: ['Como 1907', 'Como', '科莫'],
  fiorentina: ['ACF Fiorentina', 'Fiorentina', '佛罗伦萨'],
  frosinone: ['Frosinone Calcio', 'Frosinone', '弗罗西诺内'],
  genoa: ['Genoa CFC', 'Genoa', '热那亚'],
  inter: ['Internazionale', 'Inter Milan', 'Inter Milano', 'FC Internazionale Milano', 'Inter', '国米', '国际米兰'],
  juventus: ['Juventus FC', 'Juventus', '尤文', '尤文图斯'],
  lazio: ['SS Lazio', 'Lazio', '拉齐奥'],
  lecce: ['US Lecce', 'Lecce', '莱切'],
  monza: ['AC Monza', 'Monza', '蒙扎'],
  napoli: ['SSC Napoli', 'Napoli', '那不勒斯'],
  parma: ['Parma Calcio 1913', 'Parma', '帕尔马'],
  sassuolo: ['US Sassuolo Calcio', 'Sassuolo', '萨索洛'],
  torino: ['Torino FC', 'Torino', '都灵'],
  udinese: ['Udinese Calcio', 'Udinese', '乌迪内斯'],
  venezia: ['Venezia FC', 'Venezia', '威尼斯'],

  // Bundesliga
  koln: ['1. FC Köln', '1 FC Koln', 'FC Köln', 'FC Koln', 'Cologne', '科隆'],
  hoffenheim: ['TSG Hoffenheim', 'Hoffenheim', '霍芬海姆'],
  bayerleverkusen: ['Bayer 04 Leverkusen', 'Bayer Leverkusen', 'Leverkusen', '勒沃库森'],
  bayernmunich: ['Bayern Munich', 'Bayern München', 'Bayern Muenchen', '拜仁', '拜仁慕尼黑'],
  borussiadortmund: ['Borussia Dortmund', 'Dortmund', 'BVB', '多特', '多特蒙德'],
  borussiamonchengladbach: ['Borussia Mönchengladbach', 'Borussia Monchengladbach', "Borussia M'gladbach", 'Gladbach', '门兴', '门兴格拉德巴赫'],
  eintrachtfrankfurt: ['Eintracht Frankfurt', 'Frankfurt', '法兰克福'],
  augsburg: ['FC Augsburg', 'Augsburg', '奥格斯堡'],
  schalke04: ['FC Schalke 04', 'Schalke 04', 'Schalke', '沙尔克04'],
  mainz: ['FSV Mainz 05', 'Mainz 05', 'Mainz', '美因茨', '美因茨05'],
  hamburg: ['Hamburger SV', 'Hamburg SV', 'Hamburg', '汉堡'],
  rbleipzig: ['RB Leipzig', 'Leipzig', '莱比锡', '莱比锡红牛'],
  freiburg: ['SC Freiburg', 'Freiburg', '弗赖堡'],
  paderborn: ['SC Paderborn 07', 'Paderborn 07', 'Paderborn', '帕德博恩'],
  elversberg: ['SV Elversberg', 'Elversberg', '埃尔弗斯贝格'],
  unionberlin: ['1. FC Union Berlin', 'Union Berlin', '柏林联合'],
  stuttgart: ['VfB Stuttgart', 'Stuttgart', '斯图加特'],
  werderbremen: ['Werder Bremen', 'Bremen', '云达不来梅'],

  // Ligue 1
  angers: ['Angers SCO', 'Angers', '昂热'],
  auxerre: ['AJ Auxerre', 'Auxerre', '欧塞尔'],
  troyes: ['ESTAC Troyes', 'Troyes', '特鲁瓦'],
  lehavre: ['Le Havre AC', 'Le Havre', '勒阿弗尔'],
  lemans: ['Le Mans FC', 'Le Mans', '勒芒'],
  lens: ['RC Lens', 'Lens', '朗斯'],
  lille: ['LOSC Lille', 'Lille OSC', 'Lille', '里尔'],
  lorient: ['FC Lorient', 'Lorient', '洛里昂'],
  lyon: ['Olympique Lyonnais', 'Lyon', '里昂'],
  marseille: ['Olympique de Marseille', 'Marseille', '马赛'],
  monaco: ['AS Monaco', 'Monaco', '摩纳哥'],
  nice: ['OGC Nice', 'Nice', '尼斯'],
  parisfc: ['Paris FC', '巴黎FC'],
  parissaintgermain: ['Paris Saint-Germain', 'Paris SG', 'PSG', '巴黎圣日耳曼', '大巴黎'],
  rennes: ['Stade Rennais', 'Rennes', '雷恩'],
  strasbourg: ['RC Strasbourg Alsace', 'Strasbourg Alsace', 'Strasbourg', '斯特拉斯堡'],
  toulouse: ['Toulouse FC', 'Toulouse', '图卢兹'],
  brest: ['Stade Brestois 29', 'Stade Brestois', 'Brest', '布雷斯特']
};
// 只写入无冲突或已有明确同义关系的别名；保留前面已有的人工高优先级映射。
Object.keys(FIVE_LEAGUE_TEAM_NAME_ALIASES).forEach(function (canonical) {
  FIVE_LEAGUE_TEAM_NAME_ALIASES[canonical].forEach(function (alias) {
    const token = normalizedTeamToken(alias);
    if (token && token !== canonical && !TEAM_MATCH_ALIASES[token]) {
      TEAM_MATCH_ALIASES[token] = canonical;
    }
  });
});

// 识别青年国家队年龄组。年龄组作为名称的一部分参与匹配，绝不折叠到成年队。
function teamAgeGroup(value) {
  const raw = clean(value);
  const match = /(?:^|[\s_-]+|(?<=[\u4e00-\u9fff]))(?:u|under)[\s_-]*(15|16|17|18|19|20|21|22|23)$/i.exec(raw);
  return match ? { age: match[1], base: raw.slice(0, match.index).trim() } : { age: '', base: raw };
}
function canonicalTeamBase(value) {
  const normalized = normalizedTeamToken(value);
  if (TEAM_MATCH_ALIASES[normalized]) return TEAM_MATCH_ALIASES[normalized];
  if (TEAM_CHINESE_TO_KEY[normalized]) return TEAM_CHINESE_TO_KEY[normalized];
  let chineseOnly = normalized;
  if (/^[a-z]+[\u4e00-\u9fff]/.test(chineseOnly)) chineseOnly = chineseOnly.replace(/^[a-z]+/, '');
  if (/[\u4e00-\u9fff][a-z]+$/.test(chineseOnly)) chineseOnly = chineseOnly.replace(/[a-z]+$/, '');
  if (chineseOnly && chineseOnly !== normalized) {
    return TEAM_MATCH_ALIASES[chineseOnly] || TEAM_CHINESE_TO_KEY[chineseOnly] || normalized;
  }
  return normalized;
}
function normalizeTeamName(value) {
  const group = teamAgeGroup(value);
  const base = canonicalTeamBase(group.base);
  return base ? base + (group.age ? 'u' + group.age : '') : '';
}
function sameTeamName(a, b) {
  const x = normalizeTeamName(a), y = normalizeTeamName(b);
  return !!x && !!y && x === y;
}
function teamChineseName(value) {
  const raw = clean(value);
  if (!raw) return '';
  const group = teamAgeGroup(raw);
  const base = group.base;
  const key = canonicalTeamBase(base);
  const chinese = TEAM_CHINESE_NAMES[key];
  if (chinese) return chinese + (group.age ? 'U' + group.age : '');
  if (/[\u4e00-\u9fff]/.test(base)) return base + (group.age ? 'U' + group.age : '');
  return raw;
}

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
  const raw=clean(url),m=/^https:\/\/([^/:?#]+)/i.exec(raw);
  if(!m||!/\.m3u8(?:[?#]|$)/i.test(raw))return false;
  const h=m[1].toLowerCase();
  return MEDIA_DOMAINS.some(function(d){return h===d||h.endsWith("."+d);});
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
