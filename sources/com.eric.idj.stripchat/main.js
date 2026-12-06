// StripChat · iDuanJu idj1 video plugin
// Public live rooms only. The host app owns playback and content filtering.
const BASE = "https://stripchat.com";
const CDN_MASTER = "https://edge-hls.doppiocdn.org";
const IMG = "https://img.doppiocdn.org";
const REFERER = BASE + "/";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const PAGE_SIZE = 60;
const MAX_OFFSET = 2000;
const CATEGORIES = [
  { id: "girls", name: "女主播" },
  { id: "couples", name: "情侣" },
  { id: "men", name: "男主播" },
  { id: "trans", name: "Trans" }
];
function str(v) { return v == null ? "" : String(v).trim(); }
function number(v, fallback) { const n = typeof v === "number" ? v : parseInt(str(v), 10); return Number.isFinite(n) ? n : fallback; }
function fail(code, message) { throw host.error(code, message); }
function pageNumber(v) { return Math.max(1, Math.floor(number(v, 1))); }
function validCategory(id) { return !id || CATEGORIES.some(c => c.id === id); }
function categoryTag(id) { return validCategory(id) && id ? id : "girls"; }
async function request(url, referer, timeout) {
  let response;
  try { response = await host.http.request({ url, headers: { Accept: "application/json, text/html;q=0.9, */*;q=0.8", Referer: referer || REFERER, "User-Agent": UA }, timeout: timeout || 25000 }); }
  catch (e) { fail("E_NETWORK", "StripChat 网络请求失败：" + str(e && e.message || e)); }
  if (!response || response.status < 200 || response.status >= 300) {
    const status = response ? response.status : 0;
    fail(status === 404 ? "E_NOT_FOUND" : status === 429 ? "E_RATE_LIMIT" : "E_HTTP", "StripChat 请求失败（HTTP " + status + "）");
  }
  return { body: str(response.body), url: str(response.url) || url, headers: response.headers || {} };
}
async function requestJSON(url, label) {
  const response = await request(url, REFERER, 25000);
  let data;
  try { data = JSON.parse(response.body); } catch (_) { fail("E_PARSE", "StripChat " + label + "数据解析失败"); }
  if (!data || typeof data !== "object") fail("E_PARSE", "StripChat " + label + "没有返回有效数据");
  return data;
}
function snapshotCover(model) {
  const id = str(model.id), stamp = str(model.snapshotTimestamp || model.popularSnapshotTimestamp || model.verifiedSnapshotTimestamp);
  return id && stamp ? IMG + "/snapshot/" + id + "/" + stamp : "";
}
function isPublic(model) { return str(model.status) === "public" && model.isLive !== false && model.isOnline !== false; }
function toItem(model) {
  const username = str(model.username);
  if (!username) return null;
  const viewers = number(model.viewersCount, 0), live = isPublic(model);
  const tags = [live ? "直播中" : "暂不可播放"];
  if (model.isHd === true) tags.push("HD");
  if (model.isNew === true) tags.push("新人");
  if (model.isVr === true) tags.push("VR");
  const country = str(model.country).toUpperCase();
  if (country) tags.push(country);
  const parts = [live ? "直播中" : "暂不可播放"];
  if (viewers > 0) parts.push(viewers + " 人在看");
  if (country) parts.push("国家 " + country);
  if (str(model.groupShowTopic)) parts.push(str(model.groupShowTopic));
  const item = { id: username, title: username, desc: "StripChat 直播主播 · " + parts.join(" · "), tags };
  const cover = snapshotCover(model);
  if (cover) { item.cover = cover; item.coverHeaders = { Referer: REFERER, "User-Agent": UA }; }
  if (viewers > 0) item.remarks = viewers + " 人在看";
  return item;
}
async function flatList(tag, offset) {
  const url = BASE + "/api/front/models?primaryTag=" + encodeURIComponent(tag) + "&limit=" + PAGE_SIZE + "&offset=" + offset + "&sortBy=stripRanking";
  const data = await requestJSON(url, "列表");
  return { models: Array.isArray(data.models) ? data.models : [], total: number(data.totalCount, 0) };
}
async function catalog(id, page) {
  if (!validCategory(str(id))) fail("E_PARSE", "StripChat 分类无效");
  const current = pageNumber(page), offset = (current - 1) * PAGE_SIZE;
  if (offset >= MAX_OFFSET) return { items: [], page: current, hasMore: false };
  const result = await flatList(categoryTag(str(id)), offset);
  const items = result.models.map(toItem).filter(Boolean), total = result.total > 0 ? result.total : MAX_OFFSET;
  return { items, page: current, hasMore: items.length > 0 && offset + result.models.length < total && offset + result.models.length < MAX_OFFSET };
}
function readFlag(scope, key) { const m = new RegExp('"' + key + '":(true|false)').exec(scope); return m ? m[1] === "true" : null; }
function readText(scope, key) { const m = new RegExp('"' + key + '":"([^"]*)"').exec(scope); return m ? m[1].replace(/\\u0026/g, "&") : ""; }
function readNumber(scope, key) { const m = new RegExp('"' + key + '":(\\d+)').exec(scope); return m ? number(m[1], 0) : 0; }
function parseProfile(html, username) {
  if (!html) return null;
  const marker = '"username":"' + username + '"', anchor = html.toLowerCase().indexOf(marker.toLowerCase());
  if (anchor < 0) return null;
  let depth = 0, start = -1;
  for (let i = anchor; i >= Math.max(0, anchor - 50000); i--) {
    const ch = html.charAt(i);
    if (ch === "}") depth++;
    else if (ch === "{") { if (depth === 0) { start = i; break; } depth--; }
  }
  if (start < 0) return null;
  const scope = html.slice(start, start + 30000);
  const model = { id: readNumber(scope, "id"), username, status: readText(scope, "status"), streamName: readText(scope, "streamName"), snapshotTimestamp: str(readNumber(scope, "snapshotTimestamp")), country: readText(scope, "country"), viewersCount: readNumber(scope, "viewersCount"), isHd: readFlag(scope, "isHd"), isNew: readFlag(scope, "isNew"), isVr: readFlag(scope, "isVr"), isLive: readFlag(scope, "isLive"), isOnline: readFlag(scope, "isOnline") };
  return model.id > 0 ? model : null;
}
async function findModel(username) {
  try {
    const profile = await request(BASE + "/" + encodeURIComponent(username), REFERER, 25000);
    const model = parseProfile(profile.body, username);
    if (model) return model;
  } catch (_) { /* Fall back to public catalogue lookup. */ }
  for (const category of CATEGORIES) {
    const list = await flatList(category.id, 0);
    const found = list.models.find(m => str(m.username).toLowerCase() === username.toLowerCase());
    if (found) return found;
  }
  return null;
}
function qualityOf(line) { const m = /RESOLUTION=\d+x(\d+)/i.exec(line); return m ? number(m[1], 0) : 0; }
function withKey(url) {
  const value = str(url);
  if (!value) return "";
  const clean = value.replace(/[?&]psch=[^&]*/g, "").replace(/[?&]pkey=[^&]*/g, "");
  return clean + (clean.includes("?") ? "&" : "?") + "psch=v2&pkey=B0p93vi8Uj6AYyZb";
}
function parseVariants(body, masterURL) {
  const lines = str(body).split("\n"), out = [];
  const baseDirectory = masterURL.slice(0, masterURL.lastIndexOf("/") + 1);
  let pending = "";
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("#EXT-X-STREAM-INF")) { pending = line; continue; }
    if (!line || line.startsWith("#")) continue;
    if (pending) {
      let url = line;
      if (url.startsWith("/")) url = CDN_MASTER + url;
      else if (url.indexOf("://") < 0) url = baseDirectory + url;
      out.push({ url: withKey(url), quality: qualityOf(pending) });
      pending = "";
    }
  }
  out.sort((a, b) => b.quality - a.quality);
  return out;
}
async function loadStreams(model) {
  if (!isPublic(model)) fail("E_UNSUPPORTED", "该主播当前不是公开直播，无法播放");
  const streamId = str(model.streamName || model.id).replace(/[^0-9A-Za-z_-]/g, "");
  if (!streamId) fail("E_PARSE", "StripChat 没有取得直播流标识");
  const masterURL = CDN_MASTER + "/hls/" + streamId + "/master/" + streamId + "_auto.m3u8?playlistType=standard";
  const master = await request(masterURL, REFERER, 25000), variants = parseVariants(master.body, masterURL);
  if (!variants.length) fail("E_PARSE", "主播当前没有可用的直播清晰度");
  const streams = [];
  for (const variant of variants) {
    try {
      const probe = await request(variant.url, REFERER, 18000);
      if (probe.body.includes("#EXTINF") && !probe.body.includes("media.mp4")) {
        const stream = { name: variant.quality > 0 ? variant.quality + "P" : "自动", url: variant.url, format: "hls", headers: { Referer: REFERER, Origin: BASE, "User-Agent": UA } };
        if (!streams.some(s => s.url === stream.url)) streams.push(stream);
      }
    } catch (_) { /* Keep other available qualities. */ }
  }
  if (!streams.length) fail("E_NOT_FOUND", "主播当前没有可播放的公开画面，可能已下线");
  return streams;
}
export default {
  async home() {
    const categories = CATEGORIES.map(c => ({ id: c.id, name: c.name }));
    const result = await catalog("girls", 1);
    return { categories, items: result.items.slice(0, 12) };
  },
  async category({ id = "girls", page = 1 } = {}) { return await catalog(str(id) || "girls", page); },
  async search({ keyword = "", page = 1 } = {}) {
    const q = str(keyword).toLowerCase(), current = pageNumber(page);
    if (!q || current > 1) return { items: [], page: current, hasMore: false };
    const results = [], seen = Object.create(null);
    if (/^[a-z0-9_-]{3,40}$/.test(q)) {
      try {
        const profile = await request(BASE + "/" + encodeURIComponent(q), REFERER, 18000), direct = parseProfile(profile.body, q);
        if (direct) { results.push(toItem(direct)); seen[q] = true; }
      } catch (_) { /* Search public catalogues below. */ }
    }
    for (const category of CATEGORIES) {
      const result = await flatList(category.id, 0);
      for (const model of result.models) {
        const username = str(model.username), key = username.toLowerCase();
        if (!key || seen[key] || key.indexOf(q) < 0) continue;
        seen[key] = true; results.push(toItem(model));
        if (results.length >= PAGE_SIZE) break;
      }
      if (results.length >= PAGE_SIZE) break;
    }
    return { items: results.filter(Boolean), page: current, hasMore: false };
  },
  async detail({ id } = {}) {
    const username = str(id);
    if (!username) fail("E_PARSE", "StripChat 主播 ID 为空");
    const model = await findModel(username);
    if (!model) fail("E_NOT_FOUND", "StripChat 没有找到该主播，可能已下线");
    const item = toItem(model);
    return { title: username, cover: item && item.cover, desc: item ? item.desc : "StripChat 直播主播", lines: [{ name: "直播", episodes: [{ id: username, name: isPublic(model) ? "直播中" : "当前不可播放" }] }] };
  },
  async play({ id, episodeId } = {}) {
    const username = str(episodeId || id);
    if (!username) fail("E_PARSE", "StripChat 主播 ID 为空");
    const model = await findModel(username);
    if (!model) fail("E_NOT_FOUND", "StripChat 主播不存在或已下线");
    return { streams: await loadStreams(model) };
  }
};
