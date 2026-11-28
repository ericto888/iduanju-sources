// 足球直播 · iDuanJu idj1 插件
// 数据与播放地址由自有赛事 API 提供；API 只能返回用户有权使用的直播信号。
// 当前 sports-api.example.com 是待替换占位域名，完成服务部署后再发布到目录索引。
const API = 'https://sports-api.example.com';
const UA = 'iDuanJu-FootballLive/0.1.0';
const LEAGUES = [
  { id: 'all', name: '全部赛事' },
  { id: 'premier-league', name: '英超' },
  { id: 'la-liga', name: '西甲' },
  { id: 'bundesliga', name: '德甲' },
  { id: 'serie-a', name: '意甲' },
  { id: 'ligue-1', name: '法甲' },
  { id: 'champions-league', name: '欧冠' },
  { id: 'chinese-super-league', name: '中超' }
];

function clean(v) {
  return String(v == null ? '' : v).replace(/\\s+/g, ' ').trim();
}
function enc(v) { return encodeURIComponent(String(v == null ? '' : v)); }
function apiToken() {
  const v = clean(host.settings && host.settings.apiToken);
  return v && v.indexOf('@@secret:') !== 0 ? v : '';
}
async function request(path) {
  const headers = { Accept: 'application/json', 'User-Agent': UA };
  const token = apiToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await host.http.request({
    url: API + path,
    headers,
    responseType: 'json',
    timeout: 20000
  });
  if (!res || res.status < 200 || res.status >= 300) {
    throw host.error('E_HTTP', '足球赛事服务请求失败：HTTP ' + (res ? res.status : 0));
  }
  const body = res.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw host.error('E_PARSE', '足球赛事服务返回的数据格式不正确');
  }
  if (body.error) throw host.error('E_UPSTREAM', clean(body.error).slice(0, 160));
  return body;
}
function matchItem(m) {
  const id = clean(m && m.id);
  const home = clean(m && m.home);
  const away = clean(m && m.away);
  if (!id || !home || !away) return null;
  const score = m.score && typeof m.score === 'object'
    ? clean(m.score.home) + ' - ' + clean(m.score.away)
    : clean(m.score);
  const status = clean(m.status);
  const minute = clean(m.minute);
  const time = clean(m.kickoff || m.time);
  let remarks = status === 'live' ? ('直播中' + (minute ? ' · ' + minute + "'" : '')) :
    status === 'finished' ? '已结束' : (time || '赛程待定');
  if (score) remarks += ' · ' + score;
  return {
    id,
    title: home + ' vs ' + away,
    remarks,
    desc: [clean(m.league), time, status, score].filter(Boolean).join(' · ')
  };
}
function matchList(data) {
  const rows = Array.isArray(data.matches) ? data.matches :
    Array.isArray(data.items) ? data.items : [];
  return rows.map(matchItem).filter(Boolean);
}
function leagueName(id, fallback) {
  const found = LEAGUES.find(x => x.id === id);
  return found ? found.name : clean(fallback || id);
}
function matchDescription(m) {
  return [
    clean(m.league),
    clean(m.kickoff || m.time),
    clean(m.status),
    clean(m.minute) ? clean(m.minute) + "'" : '',
    m.score && typeof m.score === 'object'
      ? clean(m.score.home) + ' - ' + clean(m.score.away)
      : clean(m.score)
  ].filter(Boolean).join(' · ');
}
function safeStream(s) {
  return s && clean(s.id) && clean(s.name) && s.available !== false && s.status !== 'offline';
}

export default {
  async init() {
    host.log('足球直播插件已加载；API=' + API);
  },

  async home() {
    const data = await request('/api/matches/today');
    return {
      categories: LEAGUES,
      items: matchList(data).slice(0, 20)
    };
  },

  async category({ id, page = 1 }) {
    const league = clean(id) || 'all';
    const query = '?page=' + Math.max(1, Number(page) || 1) +
      (league !== 'all' ? '&league=' + enc(league) : '');
    const data = await request('/api/matches/today' + query);
    const items = matchList(data);
    return {
      items,
      page: Math.max(1, Number(page) || 1),
      hasMore: data.hasMore === true
    };
  },

  async search({ keyword, page = 1 }) {
    const q = clean(keyword);
    if (!q) return { items: [], page: 1, hasMore: false };
    const data = await request('/api/matches/search?q=' + enc(q) +
      '&page=' + Math.max(1, Number(page) || 1));
    return {
      items: matchList(data),
      page: Math.max(1, Number(page) || 1),
      hasMore: data.hasMore === true
    };
  },

  async detail({ id }) {
    const matchId = clean(id);
    if (!matchId) throw host.error('E_NOT_FOUND', '比赛编号为空');
    const results = await Promise.all([
      request('/api/matches/' + enc(matchId)),
      request('/api/matches/' + enc(matchId) + '/streams')
    ]);
    const m = results[0].match || results[0];
    const streams = Array.isArray(results[1].streams) ? results[1].streams : [];
    const lines = streams.filter(safeStream).map(s => ({
      name: clean(s.name),
      episodes: [{
        id: matchId + '::' + clean(s.id),
        name: clean(s.quality || s.name || '直播')
      }]
    }));
    return {
      title: clean(m.home) + ' vs ' + clean(m.away),
      desc: matchDescription(m) + (lines.length ? '\\n可用线路：' + lines.length : '\\n当前没有可用的授权直播线路'),
      lines
    };
  },

  async play({ episodeId }) {
    const value = clean(episodeId);
    const split = value.indexOf('::');
    if (split <= 0 || split >= value.length - 2) {
      throw host.error('E_PARSE', '比赛线路编号无效');
    }
    const matchId = value.slice(0, split);
    const streamId = value.slice(split + 2);
    const data = await request('/api/matches/' + enc(matchId) +
      '/play?stream=' + enc(streamId));
    const url = clean(data.url);
    if (!/^https:\/\//i.test(url)) {
      throw host.error('E_PARSE', '赛事服务没有返回 HTTPS 播放地址');
    }
    const format = clean(data.format).toLowerCase() || 'hls';
    if (format !== 'hls' && format !== 'mp4') {
      throw host.error('E_UNSUPPORTED', '暂不支持该直播格式：' + format);
    }
    const headers = {};
    const allowed = ['Referer', 'User-Agent', 'Origin', 'Accept', 'Accept-Language'];
    for (const key of allowed) {
      if (data.headers && data.headers[key]) headers[key] = clean(data.headers[key]);
    }
    return {
      streams: [{
        name: clean(data.name || '直播线路'),
        url,
        format,
        headers
      }]
    };
  }
};
