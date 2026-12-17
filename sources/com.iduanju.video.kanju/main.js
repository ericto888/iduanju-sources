// kanju.ai（看剧AI）iDJ 插件
// 数据来自 kanju.ai /v1 接口；播放直链取自 playback line_options；弹幕走 danmuku 分片清单
const SITE = 'kanju.ai';
const BASE = 'https://kanju.ai';
const SIGN_KEY = '557d0e4ae929f438da6bd84412374e6086b8af09b3fed54bf22601d5bf8c54a0';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const EP_PAGE = 200;      // 服务端 episodes limit 硬上限
const EP_MAX_PAGES = 6;   // 最多拉 6 页（1200 集），超长剧截断
const DM_MAX = 12000;
const KIND_LABEL = {
  movie: '电影', series: '电视剧', short_drama: '短剧', anime: '动漫',
  variety: '综艺', documentary: '纪录片', sports: '体育'
};

/* ---------------- 签名与请求 ---------------- */
function randHex(n) {
  if (host.crypto && typeof host.crypto.randomHex === 'function') {
    return host.crypto.randomHex(n);
  }
  let s = '';
  for (let i = 0; i < n; i++) s += ('0' + Math.floor(Math.random() * 256).toString(16)).slice(-2);
  return s;
}

function uuid() {
  const hex = randHex(16).toLowerCase();
  const v = ['8', '9', 'a', 'b'][parseInt(hex.charAt(16), 16) & 3];
  return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-4' + hex.slice(13, 16) + '-' + v + hex.slice(17, 20) + '-' + hex.slice(20, 32);
}

function hmacSha256Hex(key, msg) {
  return host.crypto.hmac('sha256', key, msg, { keyEncoding: 'utf8', in: 'utf8', out: 'hex' });
}

function signedHeaders(method, pathQuery) {
  const ts = String(Date.now());
  const nonce = randHex(16);
  const sig = hmacSha256Hex(SIGN_KEY, method.toUpperCase() + '\n' + pathQuery + '\n' + ts + '\n' + nonce);
  return {
    'X-AI-Movie-Site-Host': SITE,
    'x-ai-movie-timestamp': ts,
    'x-ai-movie-nonce': nonce,
    'x-ai-movie-signature': sig,
    'x-ai-movie-client-name': 'dianyingtiantang-frontend',
    'x-ai-movie-client-version': '1.0.0',
    'x-ai-movie-protocol-version': '2026-07-05.library-v2.playback-v1',
    'accept': 'application/json',
    'origin': BASE,
    'referer': BASE + '/',
    'user-agent': UA
  };
}

async function apiCall(method, pathQuery, body) {
  let r = null;
  let status = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    const h = signedHeaders(method, pathQuery);
    const opt = { url: BASE + pathQuery, method: method, headers: h, timeout: 20000 };
    if (body !== undefined && body !== null) {
      h['content-type'] = 'application/json';
      opt.body = JSON.stringify(body);
    }
    try {
      r = await host.http.request(opt);
    } catch (e) {
      if (attempt === 1) {
        if (e && e.code && String(e.code).indexOf('E_') === 0) throw e;
        throw host.error('E_NETWORK', '连不上 kanju.ai：' + (e && e.message ? e.message : e));
      }
      continue;
    }
    status = Number(r && r.status ? r.status : 0);
    if (status >= 200 && status < 300) break;
    if (status !== 503) break;
  }
  const text = String(r && r.body != null ? r.body : '');
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
  return { status: status, body: text, json: json };
}

// 沙箱无定时器，仅对瞬态网络错误或 503 做一次即时重试；429 直接报 E_RATE_LIMIT 避免继续撞限流
async function api(pathQuery) {
  const res = await apiCall('GET', pathQuery);
  if (res.status === 429) throw host.error('E_RATE_LIMIT', '请求太频繁，稍后再试');
  if (res.status < 200 || res.status >= 300) throw host.error('E_HTTP', 'kanju API ' + res.status);
  if (!res.json) throw host.error('E_PARSE', 'kanju API 返回非 JSON');
  return res.json;
}

/* ---------------- 播放解析会话（匿名或用户自填账号） ---------------- */
let playbackSessionReady = false;

function manualCredentials() {
  const st = (host && host.settings && typeof host.settings === 'object') ? host.settings : {};
  const account = typeof st.account === 'string' ? st.account.trim() : '';
  const password = typeof st.password === 'string' ? st.password : '';
  return (account && password) ? { account: account, password: password } : null;
}

async function ensurePlaybackSession(forceRefresh) {
  if (playbackSessionReady && !forceRefresh) return true;
  const creds = manualCredentials();
  if (!forceRefresh) {
    try {
      const me = await apiCall('GET', '/v1/users/me');
      if (me.status === 200 && me.json && txt(me.json.id)) {
        if (!creds || me.json.authenticated === true) {
          playbackSessionReady = true;
          return true;
        }
      }
    } catch (e) {}
  }
  if (creds) {
    try {
      const login = await apiCall('POST', '/v1/users/password/login', {
        authProtocol: 'aimovie.native-auth.v3',
        account: creds.account,
        password: creds.password
      });
      if (login.status >= 200 && login.status < 300) {
        playbackSessionReady = true;
        return true;
      }
      host.log('warn', 'kanju 账号登录失败 ' + login.status + '，回退匿名会话');
    } catch (e) {
      host.log('warn', 'kanju 账号登录异常，回退匿名会话：' + (e && e.message ? e.message : e));
    }
  }
  try {
    const anon = await apiCall('POST', '/v1/users/anonymous', { anonymous_id: uuid() });
    if (anon.status === 200 || anon.status === 201 || anon.status === 401) {
      playbackSessionReady = true;
      return true;
    }
    host.log('warn', 'kanju 匿名会话建立失败 ' + anon.status);
  } catch (e) {
    host.log('warn', 'kanju 匿名会话建立异常：' + (e && e.message ? e.message : e));
  }
  return false;
}

/* ---------------- 工具 ---------------- */
function txt(v) { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function num(v) { return typeof v === 'number' && isFinite(v) ? v : undefined; }
function absUrl(u) {
  const s = txt(u);
  if (!s) return '';
  if (s.indexOf('//') === 0) return 'https:' + s;
  if (/^https?:\/\//i.test(s)) return s;
  if (s.charAt(0) === '/') return BASE + s;
  return s;
}
function resolveAgainst(baseUrl, rel) {
  if (/^https?:\/\//i.test(rel)) return rel;
  if (host.url && typeof host.url.resolve === 'function') {
    return host.url.resolve(baseUrl, rel);
  }
  const parts = baseUrl.split('?')[0].split('/');
  parts.pop();
  const stack = parts;
  const segs = rel.split('/');
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (s === '..') stack.pop();
    else if (s !== '.' && s !== '') stack.push(s);
  }
  const protocol = stack[0];
  return protocol + '//' + stack.slice(2).join('/');
}

/* kanju 卡片 → iDJ item */
function cardToItem(c) {
  if (!c || typeof c !== 'object') return null;
  const id = txt(c.id) || txt(c.variant_id);
  const title = txt(c.title);
  if (!id || !title) return null;
  const item = { id: id, title: title };
  const cover = absUrl(c.poster_url || c.cover_url || c.backdrop_url);
  if (cover) item.cover = cover;
  const bits = [];
  if (txt(c.remarks)) bits.push(txt(c.remarks));
  else if (num(c.episode_count) && c.episode_count > 0) bits.push('全 ' + c.episode_count + ' 集');
  if (num(c.year)) bits.push(String(c.year));
  if (txt(c.area)) bits.push(txt(c.area));
  if (bits.length) item.remarks = bits.join(' · ');
  const tags = [];
  const gs = Array.isArray(c.genres) ? c.genres : [];
  for (let i = 0; i < gs.length && tags.length < 3; i++) if (txt(gs[i])) tags.push(txt(gs[i]));
  if (tags.length) item.tags = tags;
  return item;
}

function cardsToItems(cards) {
  const out = [];
  if (!Array.isArray(cards)) return out;
  for (let i = 0; i < cards.length; i++) {
    const it = cardToItem(cards[i]);
    if (it) out.push(it);
  }
  return out;
}

/* ---------------- 首页 ---------------- */
async function home() {
  const categories = [
    { id: 'feed', name: '推荐', isHome: true },
    { id: 'series', name: '电视剧' },
    { id: 'movie', name: '电影' },
    { id: 'short_drama', name: '短剧' },
    { id: 'anime', name: '动漫' },
    { id: 'variety', name: '综艺' },
    { id: 'documentary', name: '纪录片' },
    { id: 'sports', name: '体育' }
  ];
  let items = [];
  try {
    const j = await api('/v1/feed/home');
    const sections = Array.isArray(j.sections) ? j.sections : [];
    for (let i = 0; i < sections.length && items.length < 36; i++) {
      const cards = Array.isArray(sections[i].cards) ? sections[i].cards : [];
      const got = cardsToItems(cards);
      for (let k = 0; k < got.length && items.length < 36; k++) items.push(got[k]);
    }
  } catch (e) {
    // 首页拿不到也把分类交出去，用户仍能点进分类页
    host.log('warn', 'feed/home 失败：' + (e && e.message ? e.message : e));
  }
  return { categories: categories, items: items };
}

/* ---------------- 筛选面板与分类 ---------------- */
const FILTER_KINDS = [
  { id: 'movie', name: '电影' },
  { id: 'series', name: '电视剧' },
  { id: 'short_drama', name: '短剧' },
  { id: 'anime', name: '动漫' },
  { id: 'variety', name: '综艺' },
  { id: 'documentary', name: '纪录片' },
  { id: 'sports', name: '体育' }
];

const SUBGENRES_BY_KIND = {
  '': ['喜剧', '爱情', '动作', '犯罪', '科幻', '悬疑', '古装', '都市', '奇幻', '剧情', '恐怖', '动画', '逆袭', '重生'],
  movie: ['喜剧', '爱情', '动作', '犯罪', '科幻', '奇幻', '冒险', '灾难', '恐怖', '惊悚', '剧情', '战争', '歌舞', '经典', '悬疑', '动画', '同性', '网络电影'],
  series: ['偶像', '爱情', '言情', '古装', '历史', '玄幻', '谍战', '历险', '都市', '科幻', '军旅', '喜剧', '武侠', '江湖', '罪案', '青春', '家庭', '战争', '悬疑', '穿越', '宫廷', '神话', '商战', '警匪', '动作', '惊悚', '剧情', '奇幻'],
  anime: ['热血', '格斗', '机战', '少女', '竞技', '科幻', '魔幻', '爆笑', '推理', '冒险', '恋爱', '校园', '治愈', '泡面', '穿越', '灵异', '耽美', '剧场版'],
  variety: ['真人秀', '选秀', '网综', '脱口秀', '搞笑', '竞技', '情感', '访谈', '演唱会', '晚会'],
  short_drama: [
    { id: 'excl:AI漫剧', name: '真人剧' },
    { id: 'sub:AI漫剧', name: '漫剧' },
    '逆袭', '古装', '都市', '爱情', '偶像', '言情', '悬疑', '穿越', '重生', '战神', '赘婿',
    '萌宝', '系统', '无敌', '喜剧', '奇幻', '仙侠', '宫斗', '家庭', '职场', '民国', '反转', '年代', '伦理'
  ]
};

const FILTER_AREAS = [
  { id: 'area:中国大陆', name: '大陆' },
  { id: 'area:中国香港', name: '香港' },
  { id: 'area:中国台湾', name: '台湾' },
  { id: 'area:日本', name: '日本' },
  { id: 'area:韩国', name: '韩国' },
  { id: 'area:欧美', name: '欧美' },
  { id: 'area:英国', name: '英国' },
  { id: 'area:泰国', name: '泰国' }
];

const FILTER_LANGS = ['国语', '粤语', '英语', '韩语', '日语', '西班牙语', '法语', '德语', '意大利语', '泰国语']
  .map(function (l) { return { id: 'lang:' + l, name: l }; });

function buildYearItems() {
  const nowY = Math.max(2026, new Date().getFullYear());
  const out = [];
  for (let y = nowY; y >= 2016; y--) out.push({ id: 'year:' + y, name: String(y) });
  out.push({ id: 'year:2010-2015', name: '2010-2015' });
  out.push({ id: 'year:2000-2009', name: '2000-2009' });
  out.push({ id: 'year:1990-1999', name: '90年代' });
  out.push({ id: 'year:1980-1989', name: '80年代' });
  out.push({ id: 'year:before-1980', name: '1980年以前' });
  return out;
}

const FILTER_SORTS = [
  { id: 'sort:heat_desc', name: '最热' },
  { id: 'sort:updated_desc', name: '最新' }
];

async function filterPanel(arg) {
  const a = arg || {};
  const g = KIND_LABEL[txt(a.genre)] ? txt(a.genre) : '';
  const rows = [
    { type: 'genre', name: '频道', selectType: 'single', items: FILTER_KINDS }
  ];
  const rawSubs = SUBGENRES_BY_KIND[g];
  if (Array.isArray(rawSubs) && rawSubs.length) {
    rows.push({
      type: 'subgenre',
      name: '分类',
      selectType: 'single',
      items: rawSubs.map(function (x) {
        return typeof x === 'string' ? { id: 'sub:' + x, name: x } : x;
      })
    });
  }
  rows.push({ type: 'area', name: '地区', selectType: 'single', items: FILTER_AREAS });
  rows.push({ type: 'language', name: '语言', selectType: 'single', items: FILTER_LANGS });
  rows.push({ type: 'year', name: '年份', selectType: 'single', items: buildYearItems() });
  rows.push({ type: 'sort', name: '排序', selectType: 'single', items: FILTER_SORTS });
  return { rows: rows };
}

function buildFilteredQuery(filterIds, page) {
  let kind = '';
  let genre = '';
  let excludeGenres = '';
  let area = '';
  let language = '';
  let year = '';
  let yearGte = '';
  let yearLte = '';
  let sort = 'heat_desc';

  for (let i = 0; i < filterIds.length; i++) {
    const f = txt(filterIds[i]);
    if (!f) continue;
    if (KIND_LABEL[f]) { kind = f; continue; }
    if (f.indexOf('sub:') === 0) { genre = f.slice(4); continue; }
    if (f.indexOf('excl:') === 0) { excludeGenres = f.slice(5); continue; }
    if (f.indexOf('area:') === 0) { area = f.slice(5); continue; }
    if (f.indexOf('lang:') === 0) { language = f.slice(5); continue; }
    if (f.indexOf('sort:') === 0) { sort = f.slice(5) || 'heat_desc'; continue; }
    if (f.indexOf('year:') === 0) {
      const yv = f.slice(5);
      if (/^\d{4}$/.test(yv)) { year = yv; }
      else if (yv === 'before-1980') { yearLte = '1979'; }
      else {
        const m = /^(\d{4})-(\d{4})$/.exec(yv);
        if (m) { yearGte = m[1]; yearLte = m[2]; }
      }
    }
  }

  const q = [];
  if (kind) q.push('kind=' + encodeURIComponent(kind));
  if (genre) q.push('genre=' + encodeURIComponent(genre));
  if (excludeGenres) q.push('exclude_genres=' + encodeURIComponent(excludeGenres));
  if (area) q.push('area=' + encodeURIComponent(area));
  if (language) q.push('language=' + encodeURIComponent(language));
  if (year) q.push('year=' + encodeURIComponent(year));
  if (yearGte) q.push('year_gte=' + encodeURIComponent(yearGte));
  if (yearLte) q.push('year_lte=' + encodeURIComponent(yearLte));
  q.push('sort=' + encodeURIComponent(sort));
  q.push('page=' + page);
  q.push('limit=20');
  return '/v1/browse/catalog?' + q.join('&');
}

async function category(arg) {
  const a = arg || {};
  const id = txt(a.id) || 'feed';
  const page = Math.max(1, Math.floor(Number(a.page) || 1));
  if (id === '__filter') {
    const off = Math.max(0, Math.floor(Number(a.offset) || 0));
    const p = off > 0 ? Math.floor(off / 12) + 1 : page;
    const fids = Array.isArray(a.filters) ? a.filters : [];
    const j = await api(buildFilteredQuery(fids, p));
    const items = cardsToItems(j.cards);
    const hasMore = (j.pagination && j.pagination.has_more === true) || items.length >= 20;
    return { items: items, page: p, hasMore: hasMore, nextOffset: p * 12 };
  }
  if (id === 'feed') {
    const j = await api('/v1/feed/home');
    const sections = Array.isArray(j.sections) ? j.sections : [];
    const items = [];
    for (let i = 0; i < sections.length; i++) {
      const cards = Array.isArray(sections[i].cards) ? sections[i].cards : [];
      const got = cardsToItems(cards);
      for (let k = 0; k < got.length; k++) items.push(got[k]);
    }
    return { items: items, page: page, hasMore: false };
  }
  const kind = KIND_LABEL[id] ? id : 'series';
  const j = await api('/v1/browse/catalog?kind=' + kind + '&sort=heat_desc&page=' + page + '&limit=20');
  const items = cardsToItems(j.cards);
  const hasMore = (j.pagination && j.pagination.has_more === true) || items.length >= 20;
  return { items: items, page: page, hasMore: hasMore };
}

/* ---------------- 搜索 ---------------- */
async function search(arg) {
  const a = arg || {};
  const kw = txt(a.keyword);
  const page = Math.max(1, Math.floor(Number(a.page) || 1));
  if (!kw) return { items: [], page: page, hasMore: false };
  const q = '/v1/browse/catalog?q=' + encodeURIComponent(kw) +
            '&intent=catalog_search&page=' + page + '&limit=20';
  const j = await api(q);
  const items = cardsToItems(j.cards);
  return { items: items, page: page, hasMore: items.length >= 20 };
}

// 联想词条前缀：点进去走 detail 的列表模式（kanju 的 suggest 只给词，不给作品 id）
const SUGGEST_PREFIX = 'q:';

async function suggestions(arg) {
  const a = arg || {};
  const kw = txt(a.keyword);
  if (!kw) return { items: [] };
  const limit = Math.min(20, Math.max(1, Math.floor(Number(a.limit) || 8)));
  let j;
  try { j = await api('/v1/suggest?q=' + encodeURIComponent(kw)); }
  catch (e) { return { items: [] }; }   // suggest 偶发 503，静默降级
  const raw = Array.isArray(j.suggestions) ? j.suggestions
    : Array.isArray(j.items) ? j.items
    : Array.isArray(j.data) ? j.data : [];
  const out = [];
  const seen = {};
  for (let i = 0; i < raw.length && out.length < limit; i++) {
    const s = raw[i];
    if (typeof s === 'string') {
      const t = txt(s);
      if (t && !seen[t]) { seen[t] = 1; out.push({ id: SUGGEST_PREFIX + t, title: t }); }
      continue;
    }
    if (!s || typeof s !== 'object') continue;
    const label = txt(s.label) || txt(s.title) || txt(s.keyword) || txt(s.name);
    if (!label || seen[label]) continue;
    seen[label] = 1;
    const it = { id: SUGGEST_PREFIX + label, title: label };
    const sub = txt(s.subtitle);
    if (sub) it.remarks = sub;
    const cover = absUrl(s.poster_url || s.cover);
    if (cover) it.cover = cover;
    out.push(it);
  }
  return { items: out };
}

/* ---------------- 详情 ---------------- */
async function fetchAllEpisodes(variantId, hintTotal) {
  const out = [];
  const seen = {};
  const total = num(hintTotal) || 0;
  const pages = total > EP_PAGE * EP_MAX_PAGES ? EP_MAX_PAGES : Math.max(1, Math.min(EP_MAX_PAGES, Math.ceil((total || EP_PAGE) / EP_PAGE)));
  for (let p = 0; p < pages; p++) {
    const offset = p * EP_PAGE;
    const j = await api('/v1/catalog/' + encodeURIComponent(variantId) +
                        '/episodes?limit=' + EP_PAGE + (offset ? '&offset=' + offset : ''));
    const eps = Array.isArray(j.episodes) ? j.episodes : [];
    for (let i = 0; i < eps.length; i++) {
      const e = eps[i];
      const token = txt(e.token) || txt(e.id);
      if (!token || seen[token]) continue;
      seen[token] = 1;
      out.push(e);
    }
    const pg = j.episode_pagination || {};
    if (pg.has_more !== true) break;
  }
  return out;
}

async function detail(arg) {
  const a = arg || {};
  const id = txt(a.id);
  if (!id) throw host.error('E_PARSE', '缺少作品 id');

  // 联想词条：id 形如 q:<关键词>，走二级列表
  if (id.indexOf(SUGGEST_PREFIX) === 0) {
    const kw = id.slice(SUGGEST_PREFIX.length);
    const r = await search({ keyword: kw, page: 1 });
    if (!r.items.length) throw host.error('E_NOT_FOUND', '没有搜到「' + kw + '」');
    return { title: '「' + kw + '」的搜索结果', mode: 'list', items: r.items };
  }

  const j = await api('/v1/catalog/' + encodeURIComponent(id));

  const title = txt(j.title) || '未知标题';
  const cover = absUrl(j.poster_url || j.backdrop_url || j.carousel_url);
  const descBits = [];
  if (num(j.year)) descBits.push(String(j.year));
  if (txt(j.area)) descBits.push(txt(j.area));
  if (txt(j.language)) descBits.push(txt(j.language));
  if (num(j.episode_count)) descBits.push('共 ' + j.episode_count + ' 集');
  if (txt(j.remarks)) descBits.push(txt(j.remarks));
  const meta = descBits.join(' · ');

  const actors = (Array.isArray(j.actors) ? j.actors : []).filter(txt);
  const directors = (Array.isArray(j.directors) ? j.directors : []).filter(txt);
  const genres = (Array.isArray(j.genres) ? j.genres : []).filter(txt);
  const descLines = [];
  if (meta) descLines.push(meta);
  if (directors.length) descLines.push('导演：' + directors.slice(0, 6).join(' / '));
  if (actors.length) descLines.push('主演：' + actors.slice(0, 12).join(' / '));
  if (genres.length) descLines.push('类型：' + genres.slice(0, 8).join(' / '));
  if (txt(j.description)) descLines.push('', txt(j.description));

  // 集数：先看详情里内嵌的，再按需分页补齐
  let rawEps = Array.isArray(j.episodes) ? j.episodes : [];
  if (rawEps.length < (num(j.episode_count) || 0)) {
    try {
      const more = await fetchAllEpisodes(id, j.episode_count);
      if (more.length > rawEps.length) rawEps = more;
    } catch (e) {
      host.log('warn', '补拉集数失败：' + (e && e.message ? e.message : e));
    }
  }

  const episodes = [];
  for (let i = 0; i < rawEps.length; i++) {
    const e = rawEps[i];
    const token = txt(e.token) || txt(e.id);
    if (!token) continue;
    const epNo = num(e.number) || num(e.episode_number);
    const name = txt(e.title) || txt(e.display_name) ||
                 (epNo ? '第 ' + epNo + ' 集'
                       : '第 ' + (num(e.sequence_index) != null ? e.sequence_index + 1 : i + 1) + ' 集');
    episodes.push({ id: token, name: name });
  }

  // 线路：真实线路在 play 时由 playback 接口动态下发，这里给一个聚合入口
  const lines = episodes.length
    ? [{ name: '聚合线路（自动展开多源）', episodes: episodes }]
    : [];

  const out = {
    id: id,
    title: title,
    desc: descLines.join('\n'),
    lines: lines
  };
  if (cover) out.cover = cover;
  if (actors.length) out.cast = actors.slice(0, 12).map(function (n) { return { name: n }; });
  if (genres.length) out.tags = genres.slice(0, 8);
  return out;
}

/* ---------------- 播放（含 4K / 官方线路 resolve-line 票据解析） ---------------- */
const HTTPS_STD_PORT = /^https:\/\/[^\/:?#]+(?::443)?(?:\/|\?|#|$)/i;
const OFFICIAL_HOST = /ixigua|byteimg|bytetos|onewsvod|toutiaovod|volccdn|bytedance|pstatp|douyinvod|cmecloud|wikjdd/i;
const PLAY_CACHE = {};
const PLAY_CACHE_TTL = 10 * 60 * 1000;
const PLAY_CACHE_MAX = 30;
const MAX_RESOLVE_CALLS = 4;

function isHlsStream(url, urlKind) {
  const k = txt(urlKind).toLowerCase();
  if (k === 'm3u8' || k === 'hls') return true;
  if (k === 'mp4') return false;
  if (/\.m3u8(\?|#|$)/i.test(url) || /\/doapi\/m3u8\//i.test(url)) return true;
  if (/\.mp4(\?|#|$)/i.test(url) || /[?&]mime_type=video_mp4(?:&|$)/i.test(url)) return false;
  if (OFFICIAL_HOST.test(url)) return false;
  return true;
}

// TEMP 2026-12-17：4K 线路开关（mpv 播 4K 旋转卡顿/缓冲，临时屏蔽）。默认屏蔽；
// 后续恢复时把 manifest 里 quality4k 的 default 改回“放行 4K”即可，或删掉本开关。
function block4K() {
  const st = (host && host.settings && typeof host.settings === 'object') ? host.settings : {};
  const v = typeof st.quality4k === 'string' ? st.quality4k.trim() : '';
  return v !== '放行 4K';
}

function is4KOption(o) {
  const lbl = txt(o && o.label);
  const pid = txt(o && o.provider_id).toLowerCase();
  return /4k/i.test(lbl) || pid === 'bytevod-lv5' || pid === 'bytevod-cloudflare-4k' || pid.indexOf('4k') >= 0;
}

function ticketOf(o) {
  if (!o || typeof o !== 'object') return '';
  if (txt(o.resolve_ticket)) return txt(o.resolve_ticket);
  const u = txt(o.url);
  return u.indexOf('resolve://') === 0 ? u.slice('resolve://'.length) : '';
}

function ticketPriority(o) {
  const pid = txt(o && o.provider_id).toLowerCase();
  const lbl = txt(o && o.label);
  if (pid === 'bytevod-lv5') return 110;
  if (pid === 'bytevod-cloudflare-4k') return 105;
  if (/4k/i.test(lbl) || pid.indexOf('4k') >= 0) return 100;
  if (pid === 'bytevod-lv2') return 85;
  if (pid === 'bytevod-lv3') return 82;
  if (pid === 'official-v') return 80;
  if (pid === 'bytevod-yun-1080') return 75;
  if (pid === 'dong') return 70;
  if (pid === 'bytevod-cloudflare') return 65;
  if (pid === 'bytedance') return 55;
  if (/1080p/i.test(lbl)) return 60;
  return 40;
}

function buildStream(o, resolvedLine, fallbackIdx) {
  const src = resolvedLine || o;
  const url = txt(src && src.url);
  if (!url || !HTTPS_STD_PORT.test(url)) return null;
  if (/\.(html?|shtml|php|jsp|aspx)(\?|#|$)/i.test(url)) return null;
  const name = txt(o && o.label) || txt(src && src.label) || txt(o && o.provider_name) || txt(o && o.provider_id) || ('线路' + (fallbackIdx + 1));
  const hls = isHlsStream(url, (resolvedLine && resolvedLine.url_kind) || (o && o.url_kind));
  const hdrs = { Referer: BASE + '/', 'User-Agent': txt(resolvedLine && resolvedLine.userAgent) || UA };
  if (resolvedLine && resolvedLine.headers && typeof resolvedLine.headers === 'object') {
    const ks = Object.keys(resolvedLine.headers);
    for (let i = 0; i < ks.length; i++) {
      const k = ks[i];
      const v = txt(resolvedLine.headers[k]);
      if (v) hdrs[k] = v;
    }
  }
  return {
    name: name,
    url: url,
    format: hls ? 'hls' : 'mp4',
    headers: hdrs
  };
}

async function resolveTicketLine(ticket) {
  let r = await apiCall('POST', '/v1/playback/resolve-line?view=compact', { ticket: ticket });
  if (r.status === 401) {
    playbackSessionReady = false;
    if (await ensurePlaybackSession(true)) {
      r = await apiCall('POST', '/v1/playback/resolve-line?view=compact', { ticket: ticket });
    }
  }
  return r;
}

function cachePlayResult(epId, streams) {
  const keys = Object.keys(PLAY_CACHE);
  if (keys.length >= PLAY_CACHE_MAX) {
    keys.sort(function (a, b) { return (PLAY_CACHE[a].at || 0) - (PLAY_CACHE[b].at || 0); });
    delete PLAY_CACHE[keys[0]];
  }
  PLAY_CACHE[epId] = { at: Date.now(), streams: streams };
}

async function play(arg) {
  const a = arg || {};
  const epId = txt(a.episodeId) || txt(a.id);
  if (!epId) throw host.error('E_PARSE', '缺少剧集 id');

  const cached = PLAY_CACHE[epId];
  if (cached && Date.now() - cached.at < PLAY_CACHE_TTL && cached.streams && cached.streams.length) {
    return { streams: cached.streams };
  }

  const j = await api('/v1/playback/episodes/' + encodeURIComponent(epId));
  const opts = Array.isArray(j.line_options) ? j.line_options.slice() : [];

  // TEMP：4K 开关。仅当存在非 4K 选项时屏蔽 4K；全是 4K 的集不屏蔽（总比播不了强）。
  const hasNon4k = opts.some(function (o) { return o && typeof o === 'object' && !is4KOption(o); });
  const skip4k = block4K() && hasNon4k;

  const fourKStreams = [];
  const officialStreams = [];
  const otherStreams = [];
  const unresolvedTickets = [];
  const skipped = [];
  const seenUrl = {};

  function pushStream(o, st) {
    if (!st || seenUrl[st.url]) return false;
    seenUrl[st.url] = 1;
    if (is4KOption(o)) fourKStreams.push(st);
    else if (txt(o.resolve_mode) === 'parse' || OFFICIAL_HOST.test(st.url)) officialStreams.push(st);
    else otherStreams.push(st);
    return true;
  }

  for (let i = 0; i < opts.length; i++) {
    const o = opts[i];
    if (!o || typeof o !== 'object') continue;
    if (skip4k && is4KOption(o)) { skipped.push(txt(o.label) || txt(o.provider_id) || '未命名'); continue; }
    const tk = ticketOf(o);
    if (tk) {
      unresolvedTickets.push({ opt: o, ticket: tk, idx: i, rank: ticketPriority(o), is4k: is4KOption(o) });
      continue;
    }
    const isDirect = txt(o.resolve_mode) === 'direct';
    const isResolved = o.resolved === true;
    const st = (isDirect || isResolved) ? buildStream(o, null, i) : null;
    if (st) pushStream(o, st);
    else skipped.push(txt(o.label) || txt(o.provider_id) || '未命名');
  }

  // 解析高优先级票据：所有 4K 线路优先，其次按需补足 1080P 官方线路（总量上限 4 条避免触发 429 与浪费词元）
  if (unresolvedTickets.length) {
    unresolvedTickets.sort(function (a, b) { return b.rank - a.rank; });
    const toResolve = [];
    let non4kBudget = Math.max(0, 2 - officialStreams.length);
    for (let i = 0; i < unresolvedTickets.length && toResolve.length < MAX_RESOLVE_CALLS; i++) {
      const item = unresolvedTickets[i];
      if (item.is4k) {
        toResolve.push(item);
      } else if (non4kBudget > 0) {
        toResolve.push(item);
        non4kBudget--;
      }
    }
    if (toResolve.length && await ensurePlaybackSession(false)) {
      let resolvedCount = 0;
      for (let i = 0; i < toResolve.length; i++) {
        const item = toResolve[i];
        try {
          const r = await resolveTicketLine(item.ticket);
          if (r.status === 429 || r.status === 402) {
            host.log('warn', 'kanju resolve-line 受限（' + r.status + '），保留已解析线路');
            break;
          }
          if (r.status >= 200 && r.status < 300 && r.json && r.json.line) {
            const st = buildStream(item.opt, r.json.line, item.idx);
            if (st && pushStream(item.opt, st)) resolvedCount++;
          } else {
            skipped.push(txt(item.opt.label) || txt(item.opt.provider_id) || '票据线路');
          }
        } catch (e) {
          host.log('warn', 'kanju 解析线路 ' + txt(item.opt.label) + ' 失败：' + (e && e.message ? e.message : e));
        }
      }
      if (resolvedCount) host.log('info', 'kanju 票据解析成功 ' + resolvedCount + ' 条（4K ' + fourKStreams.length + '）');
    }
  }

  // 4K 放最前，其次官方 1080P/高清，最后直连 m3u8，避免被宿主 12 条线路上限截断
  const streams = fourKStreams.concat(officialStreams, otherStreams);
  if (!streams.length) {
    const hint = skipped.length ? '（' + skipped.length + ' 条线路暂不可直连）' : '';
    throw host.error('E_NOT_FOUND', '该集没有可直连的播放源' + hint);
  }

  cachePlayResult(epId, streams);
  host.log('info', 'kanju 线路 ' + streams.length + ' 条（4K ' + fourKStreams.length + '，官方 ' + officialStreams.length + '）' +
           (skip4k ? '，4K 已屏蔽' : '') +
           (skipped.length ? '，跳过 ' + skipped.length + ' 条' : ''));
  return { streams: streams };
}

/* ---------------- 弹幕 ---------------- */
function dmColor(v) {
  if (typeof v === 'number' && isFinite(v) && v >= 0) {
    let h = Math.floor(v).toString(16).toUpperCase();
    while (h.length < 6) h = '0' + h;
    return '#' + h.slice(-6);
  }
  if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) return v.toUpperCase();
  return '#FFFFFF';
}

function dmMode(v) {
  const n = Number(v);
  if (n === 4) return 'bottom';
  if (n === 5) return 'top';
  if (n === 1) return 'scroll';
  const s = String(v || '').toLowerCase();
  if (s === 'top' || s === '2') return 'top';
  if (s === 'bottom' || s === '3') return 'bottom';
  return 'scroll';
}

async function fetchJsonish(url) {
  let r;
  try {
    r = await host.http.request({ url: url, method: 'GET', headers: { 'user-agent': UA }, timeout: 15000 });
  } catch (e) {
    return null;
  }
  if (!r || Number(r.status) < 200 || Number(r.status) >= 300) return null;
  const text = typeof r.body === 'string' ? r.body.trim() : '';
  if (text && (text.charAt(0) === '{' || text.charAt(0) === '[')) {
    try { return JSON.parse(text); } catch (e) {}
  }
  // 服务端若返回未自动解压的原始 gzip 字节流，按 base64 重新拉取并交由宿主 gunzip
  try {
    const rb = await host.http.request({
      url: url,
      method: 'GET',
      headers: { 'user-agent': UA },
      responseType: 'base64',
      timeout: 15000
    });
    if (!rb || Number(rb.status) < 200 || Number(rb.status) >= 300 || typeof rb.body !== 'string') return null;
    const unzipped = host.codec.gunzip(rb.body);
    return JSON.parse(unzipped);
  } catch (e) {
    return null;
  }
}

async function danmakuOf(epId) {
  let src;
  try { src = await api('/v1/danmuku/episodes/' + encodeURIComponent(epId) + '/source'); }
  catch (e) { return { items: [] }; }
  if (!src || src.status !== 'ready' || !txt(src.manifestUrl)) return { items: [] };

  const manifestUrl = txt(src.manifestUrl);
  const manifest = await fetchJsonish(manifestUrl);
  if (!manifest || !Array.isArray(manifest.segments)) return { items: [] };

  const timebaseMs = txt(manifest.timebase) === 'milliseconds';
  const items = [];
  let truncated = false;
  const segs = manifest.segments;

  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    if (!seg || !txt(seg.url)) continue;
    const count = num(seg.count);
    if (count === 0) continue;
    const segUrl = resolveAgainst(manifestUrl, txt(seg.url));
    const data = await fetchJsonish(segUrl);
    if (!data || !Array.isArray(data.items)) continue;
    for (let k = 0; k < data.items.length; k++) {
      const row = data.items[k];
      if (!Array.isArray(row) || row.length < 5) continue;
      const t = Number(row[0]);
      if (!isFinite(t)) continue;
      const seconds = timebaseMs ? t / 1000 : t;
      const text = txt(String(row[4] == null ? '' : row[4]));
      if (!text) continue;
      const it = {
        time: Math.max(0, seconds),
        text: text.slice(0, 200),
        mode: dmMode(row[1])
      };
      const color = dmColor(row[2]);
      if (color && color !== '#FFFFFF') it.color = color;
      items.push(it);
      if (items.length >= DM_MAX) { truncated = true; break; }
    }
    if (truncated) break;
  }

  items.sort(function (x, y) { return x.time - y.time; });
  const out = { items: items };
  if (truncated) out.truncated = true;
  return out;
}

async function danmaku(arg) {
  const a = arg || {};
  const epId = txt(a.episodeKey) || txt(a.episodeId);
  if (!epId) return { items: [] };
  return await danmakuOf(epId);
}

/* ---------------- 导出 ---------------- */
export default {
  home: home,
  category: category,
  filterPanel: filterPanel,
  search: search,
  suggestions: suggestions,
  detail: detail,
  play: play,
  danmaku: danmaku
};
