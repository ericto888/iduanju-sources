/**
 * 咖啡直播（idj1 · type: "video"）
 *
 * 数据来自 kafeizhibo.cc 公开接口：
 * - 直播赛程 GET /api/v1/schedule?type=all|1|2&page&size&platform=h5
 *   （type 1 足球 / 2 篮球；archors 为信号列表，stream_url 为 m3u8，
 *    取流必须带 Referer: https://kafeizhibo.cc/，不带返回 404）
 * - 录像回放 GET /api/v1/recordings?page&size[&type=1|2][&league=NBA]
 * - 回放详情 GET /api/v1/match/{match_id}/recordings
 *   （replays[].video_url 为带签名的 m3u8，分片不带 Referer）
 * 签名流地址现取现用，不缓存。原声信号（gkykp 域名）带 txSecret 签名，
 * 部分网络下 403，中文/高清信号优先排前。
 */

const BASE = 'https://kafeizhibo.cc';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15';
const PAGE_SIZE = 30;

const CATEGORIES = [
  { id: 'live', name: '直播' },
  { id: 'live-football', name: '足球直播' },
  { id: 'live-basketball', name: '篮球直播' },
  { id: 'replay', name: '录像回放' },
  { id: 'replay-nba', name: 'NBA回放' },
  { id: 'replay-football', name: '足球回放' },
];

function cleanText(value) {
  if (typeof value === 'number') return String(value);
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

async function apiGet(path) {
  let response;
  try {
    response = await host.http.request({
      url: BASE + path,
      method: 'GET',
      headers: { 'User-Agent': UA, Accept: 'application/json', Referer: BASE + '/' },
      timeout: 15000,
      responseType: 'text',
    });
  } catch (error) {
    throw host.error('E_NETWORK', '咖啡直播请求失败：' + (error && error.message ? error.message : '网络不可用'));
  }
  const status = Number(response && response.status);
  if (!(status >= 200 && status < 300)) {
    throw host.error('E_HTTP', '咖啡直播接口返回 HTTP ' + status);
  }
  let payload;
  try {
    payload = JSON.parse(String(response.body || ''));
  } catch (error) {
    throw host.error('E_PARSE', '咖啡直播接口返回内容无法解析');
  }
  if (!payload || Number(payload.code) !== 200) {
    throw host.error('E_PARSE', '咖啡直播接口返回：' + (cleanText(payload && payload.message) || '请求未完成'));
  }
  return payload.data;
}

function isBasketball(match) {
  return cleanText(match && match.type) === '2';
}

/** 篮球主客顺序与足球相反（NBA 习惯客队在前），与站点展示一致。 */
function teamsTitle(match) {
  const home = cleanText(match.home_team) || '主队';
  const away = cleanText(match.away_team) || '客队';
  return isBasketball(match) ? away + ' vs ' + home : home + ' vs ' + away;
}

function scoreText(match) {
  const home = cleanText(match.home_score);
  const away = cleanText(match.away_score);
  return isBasketball(match) ? away + ':' + home : home + ':' + away;
}

function coverOf(match) {
  const shot = cleanText(match.screenshot);
  if (shot !== '') return shot.indexOf('http') === 0 ? shot : BASE + shot;
  const cover = cleanText(match.cover_image);
  if (cover !== '' && cover.indexOf('default_cover') < 0) {
    return cover.indexOf('http') === 0 ? cover : BASE + cover;
  }
  return cleanText(match.home_team_logo) || null;
}

function liveItem(match) {
  const id = cleanText(match.match_id || match.id);
  if (!/^\d+$/.test(id)) return null;
  const status = cleanText(match.status);
  const time = cleanText(match.start_time).slice(5, 16);
  const score = status === 'live' ? ' ' + scoreText(match) : '';
  const item = {
    id: 'live:' + id,
    title: teamsTitle(match),
    remarks: (status === 'live' ? '直播中' : time) + score + ' · ' + cleanText(match.league_name),
  };
  const cover = coverOf(match);
  if (cover) item.cover = cover;
  const tags = [cleanText(match.league_name)].filter((tag) => tag !== '');
  if (tags.length > 0) item.tags = tags;
  return item;
}

function replayItem(match) {
  const id = cleanText(match.match_id || match.id);
  if (!/^\d+$/.test(id)) return null;
  const item = {
    id: 'rec:' + id,
    title: teamsTitle(match),
    remarks: cleanText(match.start_time).slice(5, 16) + ' · ' + cleanText(match.league_name) +
      ' ' + scoreText(match),
  };
  const cover = coverOf(match);
  if (cover) item.cover = cover;
  const tags = [cleanText(match.league_name)].filter((tag) => tag !== '');
  if (tags.length > 0) item.tags = tags;
  const count = parseInt(cleanText(match.recording_count), 10);
  if (isFinite(count) && count > 0) item.episodeCount = count;
  return item;
}

async function schedulePage(type, page) {
  const rows = await apiGet('/api/v1/schedule?type=' + type + '&page=' + page + '&size=' + PAGE_SIZE + '&platform=h5');
  return Array.isArray(rows) ? rows : [];
}

async function recordingsPage(page, extra) {
  const rows = await apiGet('/api/v1/recordings?page=' + page + '&size=' + PAGE_SIZE + (extra || ''));
  return Array.isArray(rows) ? rows : [];
}

function pageOf(value) {
  const number = parseInt(cleanText(value), 10);
  return isFinite(number) && number >= 1 ? number : 1;
}

async function categoryItems(categoryId, page) {
  if (categoryId === 'live' || categoryId === 'live-football' || categoryId === 'live-basketball') {
    const type = categoryId === 'live-football' ? '1' : categoryId === 'live-basketball' ? '2' : 'all';
    const rows = await schedulePage(type, page);
    const items = rows.map(liveItem).filter((item) => item !== null);
    return { items: items, page: page, hasMore: rows.length >= PAGE_SIZE };
  }
  const extra = categoryId === 'replay-nba' ? '&league=NBA' : categoryId === 'replay-football' ? '&type=1' : '';
  const rows = await recordingsPage(page, extra);
  const items = rows.map(replayItem).filter((item) => item !== null);
  return { items: items, page: page, hasMore: rows.length >= PAGE_SIZE };
}

/** 直播信号：中文/高清在前，原声在后；每条信号一条线路。 */
function liveLines(match) {
  const archors = Array.isArray(match.archors) ? match.archors : [];
  const usable = archors.filter((a) => a && cleanText(a.stream_url) !== '');
  usable.sort((a, b) => {
    const rank = (name) => (name.indexOf('原声') >= 0 ? 1 : 0);
    return rank(cleanText(a.name)) - rank(cleanText(b.name));
  });
  return usable.map((a, index) => ({
    name: cleanText(a.name) || '信号' + (index + 1),
    url: cleanText(a.stream_url),
  }));
}

async function findLiveMatch(matchId) {
  for (let page = 1; page <= 4; page++) {
    const rows = await schedulePage('all', page);
    for (let i = 0; i < rows.length; i++) {
      if (cleanText(rows[i].match_id || rows[i].id) === matchId) return rows[i];
    }
    if (rows.length < PAGE_SIZE) break;
  }
  return null;
}

async function replayDetail(matchId) {
  const data = await apiGet('/api/v1/match/' + matchId + '/recordings');
  if (!data || typeof data !== 'object' || !data.match) {
    throw host.error('E_NOT_FOUND', '咖啡直播该比赛暂无回放');
  }
  return data;
}

function parseItemId(value) {
  const match = /^(live|rec):(\d+)$/.exec(cleanText(value));
  return match ? { kind: match[1], id: match[2] } : null;
}

export default {
  async home() {
    let items = [];
    try {
      items = (await categoryItems('live', 1)).items;
    } catch (error) {
      items = [];
    }
    return {
      categories: CATEGORIES.map((entry) => ({ id: entry.id, name: entry.name })),
      items: items,
    };
  },

  async category(arg) {
    const id = cleanText(arg && arg.id);
    const known = CATEGORIES.some((entry) => entry.id === id);
    if (!known) throw host.error('E_PARSE', '咖啡直播没有这个分类');
    return categoryItems(id, pageOf(arg && arg.page));
  },

  async search(arg) {
    const keyword = cleanText(arg && arg.keyword);
    if (keyword === '') return { items: [], page: 1, hasMore: false };
    const hit = (match) => {
      const text = [match.league_name, match.home_team, match.away_team].join(' ');
      return text.indexOf(keyword) >= 0;
    };
    const liveRows = await schedulePage('all', 1);
    const recRows = await recordingsPage(1, '');
    const items = liveRows.filter(hit).map(liveItem)
      .concat(recRows.filter(hit).map(replayItem))
      .filter((item) => item !== null);
    return { items: items, page: 1, hasMore: false };
  },

  async detail(arg) {
    const parsed = parseItemId(arg && arg.id);
    if (!parsed) throw host.error('E_PARSE', '咖啡直播比赛 ID 无效');
    if (parsed.kind === 'live') {
      const match = await findLiveMatch(parsed.id);
      if (!match) throw host.error('E_NOT_FOUND', '咖啡直播该比赛已不在赛程中');
      const lines = liveLines(match);
      if (lines.length === 0) throw host.error('E_NOT_FOUND', '咖啡直播该比赛暂无信号');
      const out = {
        title: teamsTitle(match),
        desc: cleanText(match.league_name) + ' · ' + cleanText(match.start_time) +
          (cleanText(match.status) === 'live' ? ' · 直播中 ' + scoreText(match) : ''),
        lines: lines.map((line, index) => ({
          name: line.name,
          episodes: [{ id: 'live:' + parsed.id + ':' + index, name: line.name }],
        })),
      };
      const cover = coverOf(match);
      if (cover) out.cover = cover;
      return out;
    }
    const data = await replayDetail(parsed.id);
    const replays = Array.isArray(data.replays) ? data.replays : [];
    if (replays.length === 0) throw host.error('E_NOT_FOUND', '咖啡直播该比赛暂无回放');
    const out = {
      title: teamsTitle(data.match),
      desc: cleanText(data.match.league_name) + ' · ' + cleanText(data.match.start_time) +
        ' · ' + scoreText(data.match),
      lines: replays.map((replay, index) => ({
        name: cleanText(replay.title) || '回放' + (index + 1),
        episodes: [{ id: 'rec:' + parsed.id + ':' + index, name: cleanText(replay.title) || '回放' + (index + 1) }],
      })),
    };
    const cover = coverOf(data.match) || cleanText(replays[0].cover_image);
    if (cover) out.cover = cover.indexOf('http') === 0 ? cover : BASE + cover;
    return out;
  },

  async play(arg) {
    const parts = cleanText(arg && arg.episodeId).split(':');
    if (parts.length !== 3 || !/^\d+$/.test(parts[1])) {
      throw host.error('E_PARSE', '咖啡直播播放信息无效，请刷新详情');
    }
    const kind = parts[0];
    const matchId = parts[1];
    const index = parseInt(parts[2], 10);
    if (kind === 'live') {
      const match = await findLiveMatch(matchId);
      if (!match) throw host.error('E_NOT_FOUND', '咖啡直播该比赛已不在赛程中');
      const lines = liveLines(match);
      const line = lines[index] || lines[0];
      if (!line) throw host.error('E_NOT_FOUND', '咖啡直播该比赛暂无信号');
      return {
        streams: [{
          name: line.name,
          url: line.url,
          format: 'hls',
          headers: { Referer: BASE + '/', 'User-Agent': UA },
        }],
      };
    }
    const data = await replayDetail(matchId);
    const replays = Array.isArray(data.replays) ? data.replays : [];
    const replay = replays[index] || replays[0];
    if (!replay || cleanText(replay.video_url) === '') {
      throw host.error('E_NOT_FOUND', '咖啡直播该回放已失效，请刷新详情');
    }
    return {
      streams: [{
        name: cleanText(replay.title) || '回放',
        url: cleanText(replay.video_url),
        format: 'hls',
      }],
    };
  },
};
