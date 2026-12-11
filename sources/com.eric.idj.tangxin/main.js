// 糖心Vlog · iDuanJu idj1 video plugin
// Public catalogue only: the site's search index, detail pages and HLS links.
// No account, subscription or verification token is used or embedded.
const BASE = "https://tangxinvlog.pro";
const INDEX_URL = BASE + "/search-index.json";
const MEDIA_BASE = "https://t.5gcdn.xyz/videos";
const PAGE_SIZE = 24;
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

let indexCache = null;
let indexCacheAt = 0;

function str(v) { return v == null ? "" : String(v).trim(); }
function fail(code, message) { throw host.error(code, message); }
function pageNumber(v) {
  const n = Math.floor(Number(v) || 1);
  return n > 0 ? n : 1;
}
function cleanText(v) {
  return str(v)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function looksCloudflare(body) {
  const text = str(body);
  return text.includes("challenges.cloudflare.com") ||
    text.includes("_cf_chl_opt") ||
    /<title[^>]*>\s*Just a moment/i.test(text);
}
async function request(url, referer) {
  let response;
  try {
    response = await host.http.request({
      url,
      headers: {
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7",
        Referer: referer || BASE + "/",
        "User-Agent": UA
      },
      timeout: 20000
    });
  } catch (e) {
    fail("E_NETWORK", "糖心Vlog 网络请求失败：" + str(e && e.message || e));
  }
  const body = response && response.body == null ? "" : String(response.body);
  if (looksCloudflare(body)) {
    fail("E_CF", "糖心Vlog 站点开启了 Cloudflare 人机验证，插件暂时过不了验证，请换个网络再试");
  }
  if (!response || response.status < 200 || response.status >= 300) {
    const status = response ? response.status : 0;
    fail(status === 404 ? "E_NOT_FOUND" : "E_HTTP", "糖心Vlog 请求失败（HTTP " + status + "）");
  }
  return { body, url: str(response.url) || url };
}

// search-index.json rows: [id, title, blogger, tags, duration, mediaHash, description]
async function loadIndex() {
  if (indexCache && Date.now() - indexCacheAt < 10 * 60 * 1000) return indexCache;
  const result = await request(INDEX_URL, BASE + "/");
  let data;
  try { data = JSON.parse(result.body); } catch (_) { fail("E_PARSE", "糖心Vlog 搜索索引解析失败"); }
  if (!Array.isArray(data)) fail("E_PARSE", "糖心Vlog 搜索索引格式不对");
  const rows = [];
  for (const row of data) {
    if (!Array.isArray(row) || row.length < 6) continue;
    const id = str(row[0]);
    const title = cleanText(row[1]);
    if (!/^[0-9a-f]{6,32}$/i.test(id) || !title) continue;
    rows.push({
      id,
      title,
      blogger: cleanText(row[2]),
      tags: Array.isArray(row[3]) ? row[3].map(cleanText).filter(Boolean) : [],
      durationText: str(row[4]),
      mediaHash: str(row[5]),
      desc: cleanText(row[6])
    });
  }
  if (!rows.length) fail("E_PARSE", "糖心Vlog 搜索索引没有可用条目");
  indexCache = rows;
  indexCacheAt = Date.now();
  return rows;
}
function coverOf(row) {
  return /^[0-9a-f]{12,64}$/i.test(row.mediaHash)
    ? MEDIA_BASE + "/" + row.mediaHash + "/cover.jpg"
    : "";
}
function toItem(row) {
  const item = {
    id: row.id,
    title: row.title,
    cover: coverOf(row),
    remarks: row.durationText || "",
    tags: row.tags.slice(0, 6)
  };
  if (row.blogger) item.desc = row.blogger;
  return item;
}
function paginate(rows, page) {
  const current = pageNumber(page);
  const start = (current - 1) * PAGE_SIZE;
  const items = rows.slice(start, start + PAGE_SIZE).map(toItem);
  return { items, page: current, hasMore: start + PAGE_SIZE < rows.length };
}
function topValues(rows, pick, limit) {
  const counts = new Map();
  for (const row of rows) {
    for (const value of pick(row)) {
      if (value) counts.set(value, (counts.get(value) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"))
    .slice(0, limit)
    .map(entry => entry[0]);
}
async function categories() {
  const rows = await loadIndex();
  const result = [
    { id: "latest", name: "最新发布", group: "栏目" },
    { id: "all", name: "全部视频", group: "栏目" }
  ];
  for (const tag of topValues(rows, row => row.tags, 16)) {
    result.push({ id: "tag:" + tag, name: tag, group: "标签" });
  }
  for (const blogger of topValues(rows, row => [row.blogger], 24)) {
    result.push({ id: "blogger:" + blogger, name: blogger, group: "博主" });
  }
  return result;
}
function pickVideoId(value) {
  const text = str(value);
  const match = text.match(/^[0-9a-f]{6,32}$/i) || text.match(/\/videos\/([0-9a-f]{6,32})(?:\/|$)/i);
  return match ? (match[1] || match[0]) : "";
}
function metaContent(html, property) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp('<meta[^>]+property=["\']' + escaped + '["\'][^>]+content=["\']([^"\']+)["\']', "i"),
    new RegExp('<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']' + escaped + '["\']', "i"),
    new RegExp('<meta[^>]+name=["\']' + escaped + '["\'][^>]+content=["\']([^"\']+)["\']', "i")
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(html);
    if (match) return cleanText(match[1]);
  }
  return "";
}
function durationSeconds(text) {
  const match = str(text).match(/(?:(\d+):)?(\d{1,2}):(\d{2})/);
  if (!match) return 0;
  return (Number(match[1]) || 0) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}
async function findRow(id) {
  const rows = await loadIndex();
  return rows.find(row => row.id === id) || null;
}

export default {
  async home() {
    const cats = await categories();
    const rows = await loadIndex();
    return { categories: cats, items: rows.slice(0, PAGE_SIZE).map(toItem) };
  },
  async category({ id = "latest", page = 1 } = {}) {
    const rows = await loadIndex();
    const key = str(id) || "latest";
    if (key === "latest" || key === "all") return paginate(rows, page);
    if (key.startsWith("tag:")) {
      const tag = key.slice(4);
      return paginate(rows.filter(row => row.tags.includes(tag)), page);
    }
    if (key.startsWith("blogger:")) {
      const blogger = key.slice(8);
      const matched = rows.filter(row => row.blogger === blogger);
      if (!matched.length) fail("E_NOT_FOUND", "糖心Vlog 博主不存在：" + blogger);
      return paginate(matched, page);
    }
    fail("E_PARSE", "糖心Vlog 分类无效：" + key);
  },
  async search({ keyword = "", page = 1 } = {}) {
    const query = str(keyword).toLowerCase();
    if (!query) return { items: [], page: pageNumber(page), hasMore: false };
    const rows = await loadIndex();
    const matched = rows.filter(row =>
      row.title.toLowerCase().includes(query) ||
      row.blogger.toLowerCase().includes(query) ||
      row.tags.some(tag => tag.toLowerCase().includes(query))
    );
    return paginate(matched, page);
  },
  async detail({ id } = {}) {
    const videoId = pickVideoId(id);
    if (!videoId) fail("E_PARSE", "糖心Vlog 无效的视频 id");
    const row = await findRow(videoId);
    let title = row ? row.title : "";
    let cover = row ? coverOf(row) : "";
    let desc = row ? row.desc : "";
    let tags = row ? row.tags.slice() : [];
    let duration = row ? durationSeconds(row.durationText) : 0;
    try {
      const page = await request(BASE + "/videos/" + videoId + "/", BASE + "/videos/");
      const html = page.body;
      const ogTitle = metaContent(html, "og:title").replace(/\s*\|\s*糖心Vlog\s*$/, "");
      if (ogTitle) title = ogTitle;
      const ogCover = metaContent(html, "og:image") || metaContent(html, "twitter:image");
      if (ogCover) cover = ogCover;
      const ogDesc = metaContent(html, "og:description") || metaContent(html, "description");
      if (ogDesc) desc = ogDesc;
      const pageTags = [];
      const tagPattern = /href=["']\/tags\/[^"']+["'][^>]*>([^<]+)</gi;
      let tagMatch;
      while ((tagMatch = tagPattern.exec(html)) !== null) {
        const tag = cleanText(tagMatch[1]);
        if (tag && !pageTags.includes(tag)) pageTags.push(tag);
      }
      if (pageTags.length) tags = pageTags;
      const durationMatch = desc.match(/时长\s*(\d+:\d{2}(?::\d{2})?)/);
      if (durationMatch) duration = durationSeconds(durationMatch[1]) || duration;
    } catch (e) {
      if (!row) throw e;
    }
    if (!title) fail("E_NOT_FOUND", "糖心Vlog 视频不存在：" + videoId);
    const episode = { id: videoId, name: "正片" };
    if (duration > 0) episode.duration = duration;
    return {
      id: videoId,
      title,
      cover,
      desc,
      author: row ? row.blogger : "",
      tags,
      chapters: [episode],
      episodes: [episode],
      lines: [{ name: "正片", episodes: [episode] }]
    };
  },
  async play({ id, episodeId } = {}) {
    const videoId = pickVideoId(episodeId || id);
    if (!videoId) fail("E_PARSE", "糖心Vlog 无效的视频 id");
    const detailUrl = BASE + "/videos/" + videoId + "/";
    let streamUrl = "";
    try {
      const page = await request(detailUrl, BASE + "/videos/");
      const html = page.body.replace(/\\\//g, "/");
      const direct = html.match(/data-src=["'](https?:[^"']+\.m3u8[^"']*)["']/i);
      if (direct) streamUrl = direct[1];
      if (!streamUrl) {
        const cdn = html.match(/https?:\/\/t\.5gcdn\.xyz\/videos\/[0-9a-f]+\/index\.m3u8/i);
        if (cdn) streamUrl = cdn[0];
      }
      if (!streamUrl) {
        const poster = html.match(/data-poster=["']https?:\/\/t\.5gcdn\.xyz\/videos\/([0-9a-f]+)\/cover\.jpg["']/i);
        if (poster) streamUrl = MEDIA_BASE + "/" + poster[1] + "/index.m3u8";
      }
    } catch (e) {
      const row = await findRow(videoId).catch(() => null);
      if (!row || !/^[0-9a-f]{12,64}$/i.test(row.mediaHash)) throw e;
      streamUrl = MEDIA_BASE + "/" + row.mediaHash + "/index.m3u8";
    }
    if (!streamUrl) {
      const row = await findRow(videoId).catch(() => null);
      if (row && /^[0-9a-f]{12,64}$/i.test(row.mediaHash)) {
        streamUrl = MEDIA_BASE + "/" + row.mediaHash + "/index.m3u8";
      }
    }
    if (!streamUrl) fail("E_PLAYBACK", "糖心Vlog 未找到可播放地址");
    return {
      streams: [{
        url: streamUrl,
        format: "hls",
        name: "高清",
        headers: { Referer: detailUrl, "User-Agent": UA }
      }]
    };
  }
};
