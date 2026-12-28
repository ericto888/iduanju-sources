import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const pluginPath = fileURLToPath(new URL("../sources/com.eric.idj.footballlive/main.js", import.meta.url));
const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
const teamMapPath = fileURLToPath(new URL("../data/football-team-names-zh.json", import.meta.url));
const teamMapGeneratorPath = fileURLToPath(new URL("../scripts/build-football-team-map.mjs", import.meta.url));
const teamMapData = JSON.parse(readFileSync(teamMapPath, "utf8"));
const pluginSource = readFileSync(pluginPath, "utf8").replace(
  "export default {",
  "module.exports = { __test: { LIVE_MESSAGES, liveMessages, targetListRows, parseMatches, normalizeTeamName, sameTeamName, teamChineseName, find88SourceMatch, stableLineFingerprint, lineEpisodeId, isAllowedMediaHost, isAllowedJrsDecodedMedia, isPotentiallyPlayableLink, extract88PlayerMedia, leagueForMatch, standardLeagueId, build88LeagueMapping, validSourceMatchId, apiLeagueCategories, mergeApiMatchSnapshot, sameTeamNameInCompetition, teamAgeGroup, leagueAgeGroup, explicit88SourceId, jrsChannelLines, playerPageInfo, matchStatusRank, sortMatchesByStatus, sourceMode, jrsParseIndex, jrsFindMatch, scoreLeagues, sourceProvidersEnabled, matchLiveEvent, localizedLiveMatchInfo, localizeTeamsPayload, findKafeiReplayMatch },"
);


test("allows the observed JRS 123kq.live HLS CDN only in the decoded-JRS validation path", () => {
  const api = loadPlugin();
  const media = "https://newtc-qynamipull857xyz.123kq.live/live/index.m3u8?txsecret=secret&txtime=1796689906";
  assert.equal(api.isAllowedJrsDecodedMedia(media), true);
  assert.equal(api.isAllowedMediaHost("newtc-qynamipull857xyz.123kq.live"), false);
  assert.equal(api.isAllowedJrsDecodedMedia("http://newtc-qynamipull857xyz.123kq.live/live/index.m3u8"), false);
  assert.equal(api.isAllowedJrsDecodedMedia("https://123kq.live.evil.example/live/index.m3u8"), false);
  assert.equal(api.isAllowedJrsDecodedMedia("https://evil123kq.live/live/index.m3u8"), false);
  assert.equal(api.isAllowedJrsDecodedMedia("https://newtc-qynamipull857xyz.123kq.live/live/index.ts"), false);
});

function loadPlugin(settings = {}, httpRequest = async () => ({ status: 200, body: "" })) {
  const context = {
    module: { exports: {} },
    host: {
      error: (code, message) => Object.assign(new Error(message), { code }),
      http: { request: httpRequest },
      settings,
      log: () => {}
    }
  };
  vm.runInNewContext(pluginSource, context, { filename: "football-live-main.js" });
  return Object.assign(context.module.exports.__test, { getMatches: context.module.exports.getMatches });
}

test("builds the embedded team map from the centralized JSON without drift", () => {
  execFileSync(process.execPath, [teamMapGeneratorPath, "--check"], {
    cwd: repositoryRoot,
    stdio: "pipe"
  });
  assert.equal(teamMapData.schemaVersion, 1);
  assert.equal(teamMapData.teamChineseNames.parisfc, "巴黎FC");
  assert.equal(teamMapData.teamChineseNames.parissaintgermain, "巴黎圣日耳曼");
  assert.equal(teamMapData.teamMatchAliases["巴黎"], "parissaintgermain");
  assert.ok(Object.keys(teamMapData.teamChineseNames).length >= 395);
  assert.ok(Object.keys(teamMapData.teamMatchAliases).length >= 304);
  assert.ok(Object.keys(teamMapData.fiveLeagueAliases).length >= 96);
});

test("keeps Paris FC, Paris Saint-Germain, and youth teams distinct", () => {
  const api = loadPlugin();
  assert.equal(api.normalizeTeamName("Paris FC"), "parisfc");
  assert.equal(api.normalizeTeamName("Paris Saint-Germain"), "parissaintgermain");
  assert.equal(api.teamChineseName("Paris FC"), "巴黎FC");
  assert.equal(api.teamChineseName("Paris Saint-Germain"), "巴黎圣日耳曼");
  assert.notEqual(api.normalizeTeamName("Argentina U20"), api.normalizeTeamName("Argentina"));
  assert.equal(api.sameTeamNameInCompetition("Argentina U20", "阿根廷", "fifa.world.u20", "U20世界杯"), true);
  assert.equal(api.sameTeamNameInCompetition("Argentina U20", "阿根廷", "fifa.world.u20", "成年国家队"), false);
  for (const key of ["cerclebrugge", "mechelen", "royalantwerp", "unionsg"]) {
    assert.equal(Object.prototype.hasOwnProperty.call(teamMapData.teamChineseNames, key), false);
  }
});

test("provides plugin-owned user-facing live messages", () => {
  const api = loadPlugin();
  assert.equal(api.LIVE_MESSAGES.no_match, "暂无直播线路可用");
  assert.equal(api.liveMessages().no_channels, "暂无直播线路可用");
  assert.equal(api.liveMessages().network_error, "线路源连接失败，请稍后重试");
});

test("keeps date headers in order so source fixtures receive their calendar date", () => {
  const api = loadPlugin();
  const html = [
    '<li class="live-list-group-time">2026-11-29</li>',
    '<li class="group-game-item" data-id="4672508">',
    '<span class="game-type">美职联</span>',
    '<span class="team-name">洛杉矶FC</span>',
    '<span class="team-name">圣路易斯城</span>',
    '<span class="category-game-time">09:30</span>',
    '</li>'
  ].join("");
  const matches = api.parseMatches(html);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].date, "2026-11-29");
  assert.equal(matches[0].kickoff, "09:30");
});

test("normalizes LAFC and St. Louis City aliases across ESPN and 88 names", () => {
  const api = loadPlugin();
  assert.equal(api.sameTeamName("LAFC", "Los Angeles FC"), true);
  assert.equal(api.sameTeamName("LAFC", "洛杉矶FC"), true);
  assert.equal(api.sameTeamName("St. Louis City SC", "圣路易斯城"), true);
});

test("selects the correct same-team source fixture using the recovered date", () => {
  const api = loadPlugin();
  const match = { home: "LAFC", away: "St. Louis City SC", date: "2026-11-29", kickoff: "09:30" };
  const sources = [
    { id: "111", home: "洛杉矶FC", away: "圣路易斯城", date: "2026-11-22", kickoff: "09:30" },
    { id: "222", home: "Los Angeles FC", away: "St Louis City", date: "2026-11-29", kickoff: "09:30" }
  ];
  const diagnostics = {};
  const selected = api.find88SourceMatch(match, sources, diagnostics);
  assert.equal(selected && selected.id, "222");
  assert.equal(diagnostics.reason, "matched");
});

test("allows only the observed HTTPS HLS hosts decoded from 88 sources", () => {
  const api = loadPlugin();
  assert.equal(api.isAllowedMediaHost("play.aarray.cn"), true);
  assert.equal(api.isAllowedMediaHost("hello.ooo0ooo.top"), true);
  assert.equal(api.isAllowedMediaHost("evil.ooo0ooo.top.example"), false);
  assert.equal(api.isAllowedMediaHost("pul-tenm.gkykp.com"), true);
  // Current JRS player responses use rotating subdomains on these CDN zones.
  assert.equal(api.isAllowedMediaHost("rrty-sound.hunbiad.cn"), true);
  assert.equal(api.isAllowedMediaHost("edge.gkykp.com"), true);
  assert.equal(api.isAllowedMediaHost("hlsz.yjjcfw.com"), true);
  assert.equal(api.isAllowedMediaHost("evil.hunbiad.cn.example"), false);
  assert.equal(api.isAllowedMediaHost("evil.gkykp.com.example"), false);
  assert.equal(api.isAllowedMediaHost("spqncdnct.inter.71edge.com"), true);
  assert.equal(api.isAllowedMediaHost("evil.71edge.com.example"), false);
  assert.equal(api.isAllowedMediaHost("evil.play.aarray.cn"), false);
  assert.equal(api.isAllowedMediaHost("unrelated.example"), false);
});

test("parses jrs sportsteam channel lines and whitelists their CDNs", () => {
  const api = loadPlugin();
  const html = [
    '<a class="item" data-play="/play/sm.html?id=350&id2="><strong>主播解说①</strong></a>',
    '<a class="item" data-play="/play/mgxl/?id=00584169&amp;id2="><strong>中文高清 M⑤</strong></a>',
    '<a class="item" data-play="/play/wlive/?id=9b5363c89e2f7984c76cbbbfaf389772&id2="><strong>中文高清⑥</strong></a>'
  ].join("");
  const lines = api.jrsChannelLines(html, "https://play.sportsteam356.com");
  assert.equal(lines.length, 2);
  assert.equal(lines[0].name, "中文高清 M⑤");
  assert.equal(lines[0].url, "https://play.sportsteam356.com/play/mgxl/?id=00584169&id2=");
  assert.equal(lines[1].url, "https://play.sportsteam356.com/play/wlive/?id=9b5363c89e2f7984c76cbbbfaf389772&id2=");
  assert.equal(api.isAllowedMediaHost("bf.njscwh.com"), true);
  assert.equal(api.isAllowedMediaHost("live2.hztx2020.com"), true);
  assert.equal(api.isAllowedMediaHost("evil.njscwh.com.example"), false);
});

test("recognizes jgdhds player pages used by jrs streams", () => {
  const api = loadPlugin();
  assert.equal(api.playerPageInfo("http://play.jgdhds.com/play/mgxl/?id=00584169&id2=").type, "mgxl");
  assert.equal(api.playerPageInfo("http://play.jgdhds.com/play/wlive/?id=9b5363c89e2f7984c76cbbbfaf389772&id2=").type, "wlive");
  assert.equal(api.playerPageInfo("http://play.jgdhds.com/play/wen/?id=0b9d728a30710044160b334c284c4f3e&id2=").type, "wen");
  assert.equal(api.playerPageInfo("http://evil.example/play/mgxl/?id=1&id2="), null);
});

test("recognizes 88player wrappers with varying paths and nested encoded HLS URLs", () => {
  const api = loadPlugin();
  const media = "https://hello.ooo0ooo.top/live/4672508.m3u8";
  const wrapped = "https://play.88player.top/watch?url=" + encodeURIComponent(encodeURIComponent(media)) + "&token=abc&device=ios&platform=web";
  assert.equal(api.extract88PlayerMedia(wrapped), media);
  assert.equal(api.isPotentiallyPlayableLink(wrapped), true);
});

test("does not mark unknown 88player media hosts as playable", () => {
  const api = loadPlugin();
  const wrapped = "https://play.88player.top/watch?url=" +
    encodeURIComponent("https://untrusted.example/live/test.m3u8");
  assert.equal(api.isPotentiallyPlayableLink(wrapped), false);
});

test("episode channel names are populated from the source line title", () => {
  const source = readFileSync(pluginPath, "utf8");
  assert.match(source, /episodes:\s*\[\{\s*id:\s*lineEpisodeId\(sourceMatchId,\s*link\),\s*name:\s*lineName\s*\}\]/);
  assert.doesNotMatch(source, /episodes:\s*\[\{[^}]*name:\s*''/);
});

test("batch localizeTeams reads only confirmed plugin mappings and preserves youth age groups", () => {
  const api = loadPlugin();
  const result = api.localizeTeamsPayload([
    { id: "home-1", name: "Manchester United", shortName: "Man Utd" },
    { id: "away-1", name: "Coventry City", shortName: "Coventry" },
    { id: "youth-1", name: "Manchester United U21" },
    { id: "unknown-1", name: "Unknown Example FC" }
  ]);
  assert.equal(result.inputCount, 4);
  assert.equal(result.mappedCount, 3);
  assert.deepEqual(
    JSON.parse(JSON.stringify(result.teams.map(({ id, chineseName, confirmed, source }) => ({ id, chineseName, confirmed, source })))),
    [
      { id: "home-1", chineseName: "曼联", confirmed: true, source: "football-team-map" },
      { id: "away-1", chineseName: "考文垂", confirmed: true, source: "football-team-map" },
      { id: "youth-1", chineseName: "曼联U21", confirmed: true, source: "football-team-map" }
    ]
  );
});

test("matches common ESPN English abbreviations to 88 Chinese team names", () => {
  const api = loadPlugin();
  const pairs = [
    ["Man Utd", "曼联"], ["Man City", "曼城"], ["Newcastle Utd", "纽卡斯尔联"],
    ["Spurs", "托特纳姆热刺"], ["PSG", "巴黎圣日耳曼"],
    ["Internazionale", "国际米兰"], ["Bayern München", "拜仁慕尼黑"],
    ["Athletic Bilbao", "毕尔巴鄂竞技"], ["Sporting Lisbon", "葡萄牙体育"]
  ];
  for (const [a, b] of pairs) assert.equal(api.sameTeamName(a, b), true, a + " should map to " + b);
});

test("uses league, home-away direction, date and kickoff to disambiguate source fixtures", () => {
  const api = loadPlugin();
  const match = {
    home: "Manchester United", away: "Liverpool",
    league: "Premier League", date: "2026-11-29", kickoff: "20:00"
  };
  const sources = [
    { id: "111", home: "利物浦", away: "曼联", league: "英超", date: "2026-11-29", kickoff: "20:00" },
    { id: "222", home: "曼联", away: "利物浦", league: "英超", date: "2026-11-29", kickoff: "20:00" },
    { id: "333", home: "曼联", away: "利物浦", league: "足总杯", date: "2026-11-29", kickoff: "22:00" }
  ];
  const diagnostics = {};
  const selected = api.find88SourceMatch(match, sources, diagnostics);
  assert.equal(selected && selected.id, "222");
  assert.equal(diagnostics.reason, "matched");
  assert.equal(diagnostics.matchDirection, "home-away");
});

test("accepts adjacent-day dual-team candidates as shifted fixtures, rejects beyond two days", () => {
  const api = loadPlugin();
  const match = { home: "LAFC", away: "St. Louis City SC", date: "2026-11-29", kickoff: "" };
  const diagnostics = {};
  const selected = api.find88SourceMatch(match,
    [{ id: "222", home: "洛杉矶FC", away: "圣路易斯城", date: "2026-11-30", kickoff: "" }], diagnostics);
  assert.equal(selected && selected.id, "222");
  assert.equal(diagnostics.shiftedDateMatch, true);
  assert.equal(api.find88SourceMatch(match,
    [{ id: "223", home: "洛杉矶FC", away: "圣路易斯城", date: "2026-12-02", kickoff: "" }]), null);
});

test("keeps a selected line stable when source ordering changes", () => {
  const api = loadPlugin();
  const first = { name: "国内线路 4", url: "https://play.88player.top/m3u8.html?url=https%3A%2F%2Fhello.ooo0ooo.top%2Flive%2F4672508.m3u8" };
  const second = { name: "国内线路 5", url: "https://hello.ooo0ooo.top/live/other.m3u8" };
  const id = api.lineEpisodeId("4672508", first);
  const reordered = [second, first];
  const fingerprint = id.split("::")[1].slice(1);
  const resolved = reordered.filter(item => api.stableLineFingerprint(item) === fingerprint);
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].name, "国内线路 4");
  assert.notEqual(api.stableLineFingerprint(first), api.stableLineFingerprint(second));
});


test("builds explicit ESPN league slug to standard league and 88 page ID mappings", () => {
  const api = loadPlugin();
  const scoreLeagues = [
    { slug: "eng.1", name: "English Premier League" },
    { slug: "esp.1", name: "Spanish La Liga" },
    { slug: "uefa.champions", name: "UEFA Champions League" }
  ];
  const mapping = api.build88LeagueMapping([
    { path: "/match/101/live", name: "英超" },
    { path: "/match/202/live", name: "西班牙甲级联赛" },
    { path: "/match/303/live", name: "欧洲冠军联赛" },
    { path: "/match/404/live", name: "未知联赛" }
  ], scoreLeagues);
  assert.equal(mapping.find(x => x.sourceLeagueId === "101").espnLeagueId, "eng.1");
  assert.equal(mapping.find(x => x.sourceLeagueId === "101").standardLeagueId, "英超");
  assert.equal(mapping.find(x => x.sourceLeagueId === "101").sourceLeagueId, "101");
  assert.equal(mapping.find(x => x.sourceLeagueId === "202").espnLeagueId, "esp.1");
  assert.equal(mapping.find(x => x.sourceLeagueId === "303").espnLeagueId, "uefa.champions");
  assert.equal(mapping.find(x => x.sourceLeagueId === "404").espnLeagueId, "");
});

test("prefers confirmed league ID mapping and rejects a cross-league same-team candidate", () => {
  const api = loadPlugin();
  const match = {
    home: "Manchester United", away: "Liverpool",
    league: "Premier League", apiLeague: "eng.1", date: "2026-11-29", kickoff: "20:00"
  };
  const sources = [
    { id: "101", home: "曼联", away: "利物浦", league: "英超", sourceLeagueId: "10", sourceLeagueSlug: "eng.1", date: "2026-11-29", kickoff: "20:00" },
    { id: "202", home: "曼联", away: "利物浦", league: "足总杯", sourceLeagueId: "20", sourceLeagueSlug: "eng.fa", date: "2026-11-29", kickoff: "20:00" }
  ];
  const diagnostics = {};
  const selected = api.find88SourceMatch(match, sources, diagnostics);
  assert.equal(selected && selected.id, "101");
  assert.equal(diagnostics.leagueIdMismatch, 1);
  assert.equal(diagnostics.leagueRelation, "mapped-id");
});


test("builds native dynamic league categories from the live ESPN league catalog", () => {
  const api = loadPlugin();
  const categories = api.apiLeagueCategories([
    { slug: "eng.1", name: "Premier League" },
    { slug: "jpn.1", name: "J1 League" },
    { slug: "usa.1", name: "Major League Soccer" }
  ]);
  assert.equal(JSON.stringify(categories.map(({ id, name }) => ({ id, name }))), JSON.stringify([
    { id: "all", name: "全部足球" },
    { id: "eng.1", name: "英超" },
    { id: "jpn.1", name: "日职联" },
    { id: "usa.1", name: "美职联" }
  ]));
});

test("maps Japanese J League aliases and the 88 J1 league page to ESPN jpn.1", () => {
  const api = loadPlugin();
  const leagues = [
    { slug: "jpn.1", name: "J1 League" },
    { slug: "jpn.2", name: "J2 League" }
  ];
  assert.equal(api.leagueForMatch("日职联", leagues), "jpn.1");
  assert.equal(api.leagueForMatch("日职", leagues), "jpn.1");
  assert.equal(api.leagueForMatch("Japanese J League", leagues), "jpn.1");
  assert.equal(api.leagueForMatch("J1 League", leagues), "jpn.1");
  const mapping = api.build88LeagueMapping([
    { path: "/match/133143/live", name: "日职" }
  ], leagues);
  assert.equal(mapping[0].espnLeagueId, "jpn.1");
  assert.equal(mapping[0].standardLeagueId, "日职联");
  assert.equal(mapping[0].sourceLeagueId, "133143");
  assert.equal(mapping[0].sourceLeagueName, "日职");
});


test("matches Japanese J1 ESPN team names to common 88 Chinese names", () => {
  const api = loadPlugin();
  const pairs = [
    ["Nagoya Grampus", "名古屋鲸八"],
    ["Nagoya Grampus", "名古屋鲸鱼"],
    ["Nagoya Grampus Eight", "名古屋鲸八"],
    ["Avispa Fukuoka", "福冈黄蜂"],
    ["Avispa Fukuoka", "福岡黃蜂"]
  ];
  for (const [espn, source] of pairs) {
    assert.equal(api.sameTeamName(espn, source), true, espn + " should match " + source);
  }
  const diagnostics = {};
  const selected = api.find88SourceMatch({
    home: "Nagoya Grampus", away: "Avispa Fukuoka",
    apiLeague: "jpn.1", league: "Japanese J.League",
    date: "2026-11-29", kickoff: "14:00"
  }, [{
    id: "133143", home: "名古屋鲸八", away: "福冈黄蜂",
    sourceLeagueSlug: "jpn.1", league: "日职联",
    date: "2026-11-29", kickoff: "14:00"
  }], diagnostics);
  assert.equal(selected && selected.id, "133143");
  assert.equal(diagnostics.reason, "matched");
});

test("retains numeric 88 match IDs when building the source index", () => {
  const api = loadPlugin();
  for (const id of ["7", "133143", "4672508"]) assert.equal(api.validSourceMatchId(id), true, id);
  for (const id of ["", "abc", "133143x", "  "]) assert.equal(api.validSourceMatchId(id), false, id);
});

test("uses a narrowly validated direct 88 mapping for the confirmed J1 fixture", () => {
  const api = loadPlugin();
  const match = { apiEventId: "401877524", apiLeague: "jpn.1", league: "Japanese J.League",
    home: "Machida Zelvia", away: "Tokyo Verdy 1969", date: "2026-11-29", kickoff: "15:00" };
  assert.equal(api.explicit88SourceId(match), "133147");
  assert.equal(api.explicit88SourceId({ ...match, date: "2026-11-30" }), "");
  assert.equal(api.explicit88SourceId({ ...match, away: "Kawasaki Frontale" }), "");
  assert.equal(api.explicit88SourceId({ ...match, apiLeague: "eng.1" }), "");
});

test("maps senior men's national teams between ESPN English names and 88 Chinese names", () => {
  const api = loadPlugin();
  const pairs = [
    ["Argentina", "阿根廷"], ["Brazil", "巴西"], ["England", "英格兰"],
    ["France", "法国"], ["Germany", "德国"], ["Spain", "西班牙"],
    ["Portugal", "葡萄牙"], ["Netherlands", "荷兰"], ["Japan", "日本"],
    ["Korea Republic", "韩国"], ["South Korea", "韩国"], ["China PR", "中国"],
    ["United States", "美国"], ["USA", "美国"], ["Côte d'Ivoire", "科特迪瓦"],
    ["DR Congo", "刚果民主共和国"], ["Türkiye", "土耳其"],
    ["Bosnia and Herzegovina", "波黑"], ["Czechia", "捷克"], ["Cape Verde", "佛得角"],
    ["American Samoa", "美属萨摩亚"], ["Korea DPR", "朝鲜"], ["Congo DR", "刚果民主共和国"], ["IR Iran", "伊朗"]
  ];
  for (const [espn, source] of pairs) {
    assert.equal(api.sameTeamName(espn, source), true, espn + " should map to " + source);
  }
  assert.equal(api.teamChineseName("Argentina"), "阿根廷");
  assert.equal(api.teamChineseName("China PR"), "中国");
  assert.equal(api.teamChineseName("Korea DPR"), "朝鲜");
  assert.equal(api.teamChineseName("Man Utd"), "曼联");
  assert.equal(api.sameTeamName("China PR", "中国"), true);
  assert.equal(api.sameTeamName("Argentina Women", "阿根廷"), false);
  assert.equal(api.sameTeamName("Argentina U20", "阿根廷"), false);
});

test("inherits an explicit youth age group from the ESPN and 88 competition context", () => {
  const api = loadPlugin();
  const match = {
    home: "Australia", away: "Senegal", apiLeague: "fifa.world.u17",
    league: "U17世界杯", date: "2026-12-01", kickoff: "20:30"
  };
  const sources = [{
    id: "401936999", home: "澳大利亚", away: "塞内加尔",
    sourceLeagueName: "U17世界杯", date: "2026-12-01", kickoff: "20:30"
  }];
  const diagnostics = {};
  const selected = api.find88SourceMatch(match, sources, diagnostics);
  assert.equal(selected && selected.id, "401936999");
  assert.equal(diagnostics.reason, "matched");
  assert.equal(diagnostics.apiAgeGroup, "17");
  assert.equal(api.find88SourceMatch(match, [{
    id: "senior", home: "澳大利亚", away: "塞内加尔",
    sourceLeagueName: "世界杯", date: "2026-12-01", kickoff: "20:30"
  }]), null);
  assert.equal(api.find88SourceMatch(match, [{
    id: "u20", home: "澳大利亚U20", away: "塞内加尔U20",
    sourceLeagueName: "U20世界杯", date: "2026-12-01", kickoff: "20:30"
  }]), null);
  assert.equal(api.sameTeamNameInCompetition("Australia", "澳大利亚U17", "fifa.world.u17", "世界杯"), true);
  assert.equal(api.teamAgeGroup("澳大利亚U17").age, "17");
  assert.equal(api.leagueAgeGroup("fifa.world.u17"), "17");
  assert.equal(api.find88SourceMatch(match, [{
    id: "401936998", home: "澳大利亚U17", away: "塞内加尔U17",
    sourceLeagueName: "世界杯", date: "2026-12-01", kickoff: "20:30"
  }])?.id, "401936998");
});

test("maps youth national teams U15-U23 in English and Chinese without merging age groups", () => {
  const api = loadPlugin();
  const ages = [15, 16, 17, 18, 19, 20, 21, 22, 23];
  for (const age of ages) {
    const suffix = "U" + age;
    for (const [english, chinese] of [["Mexico", "墨西哥"], ["Argentina", "阿根廷"], ["Brazil", "巴西"], ["Japan", "日本"], ["Korea Republic", "韩国"]]) {
      assert.equal(api.sameTeamName(english + " " + suffix, chinese + suffix), true, english + " " + suffix);
      assert.equal(api.teamChineseName(english + " " + suffix), chinese + suffix);
      assert.equal(api.sameTeamName(english + " U-" + age, chinese + "U" + age), true);
      assert.equal(api.sameTeamName(english + " Under " + age, chinese + " U" + age), true);
    }
  }
  assert.equal(api.sameTeamName("Mexico U17", "墨西哥"), false);
  assert.equal(api.sameTeamName("墨西哥U17", "墨西哥U17"), true);
  assert.equal(api.sameTeamName("墨西哥U17", "墨西哥U20"), false);
  assert.equal(api.sameTeamName("Mexico U17", "墨西哥U20"), false);
  assert.equal(api.sameTeamName("Argentina U17", "阿根廷U17"), true);
  assert.equal(api.teamChineseName("Mexico U17"), "墨西哥U17");
  assert.equal(api.teamChineseName("Argentina U-17"), "阿根廷U17");
  assert.equal(api.sameTeamName("Argentina U17 Women", "阿根廷U17"), false);
  assert.equal(api.sameTeamName("Argentina Women", "阿根廷"), false);
});

test("maps common 2026 Chinese Super League club names without conflating national teams", () => {
  const api = loadPlugin();
  const pairs = [
    ["Shanghai Port", "上海海港"], ["Shanghai Shenhua", "上海申花"],
    ["Shandong Taishan", "山东泰山"], ["Chengdu Rongcheng", "成都蓉城"],
    ["Beijing Guoan", "北京国安"], ["Tianjin Jinmen Tiger", "天津津门虎"],
    ["Zhejiang FC", "浙江队"], ["Henan FC", "河南队"],
    ["Qingdao Hainiu", "青岛海牛"], ["Qingdao West Coast", "青岛西海岸"],
    ["Yunnan Yukun", "云南玉昆"], ["Dalian Yingbo", "大连英博"],
    ["Chongqing Tonglianglong", "重庆铜梁龙"]
  ];
  for (const [espn, source] of pairs) {
    assert.equal(api.sameTeamName(espn, source), true, espn + " should map to " + source);
  }
  assert.equal(api.sameTeamName("Shanghai Port", "中国"), false);
  assert.equal(api.sameTeamName("Paris FC", "巴黎圣日耳曼"), false);
  assert.equal(api.sameTeamName("Paris FC", "巴黎FC"), true);
  assert.equal(api.teamChineseName("Shanghai Port"), "上海海港");
  assert.equal(api.teamChineseName("Shanghai Shenhua"), "上海申花");
});

test("covers promoted and newly registered 2026/27 top-flight clubs", () => {
  const api = loadPlugin();
  const pairs = [
    ["Coventry City", "考文垂"], ["Levante UD", "莱万特"],
    ["Málaga CF", "马拉加"], ["Racing Santander", "桑坦德竞技"],
    ["RC Deportivo", "拉科鲁尼亚"], ["Frosinone", "弗罗西诺内"],
    ["AC Monza", "蒙扎"], ["Venezia FC", "威尼斯"],
    ["1. FC Köln", "科隆"], ["SV Elversberg", "埃尔弗斯贝格"],
    ["SC Paderborn 07", "帕德博恩"], ["Angers SCO", "昂热"],
    ["AJ Auxerre", "欧塞尔"], ["Le Havre AC", "勒阿弗尔"],
    ["Le Mans FC", "勒芒"], ["Paris FC", "巴黎FC"],
    ["ESTAC Troyes", "特鲁瓦"], ["Liaoning Tieren", "辽宁铁人"], ["Paris FC", "巴黎FC"]
  ];
  for (const [espn, source] of pairs) {
    assert.equal(api.sameTeamName(espn, source), true, espn + " should map to " + source);
    assert.equal(api.teamChineseName(espn), source, espn + " should display in Chinese");
  }
});

test("refreshes a cached detail snapshot with the latest API score and status", () => {
  const api = loadPlugin();
  const target = {
    id: "api:eng.1:401877524", apiLeague: "eng.1", apiEventId: "401877524",
    home: "Manchester United", away: "Liverpool", status: "upcoming",
    homeScore: 0, awayScore: 0, sourceMatchId: "4672508"
  };
  const fresh = {
    id: "api:eng.1:401877524", apiLeague: "eng.1", apiEventId: "401877524",
    home: "Manchester United", away: "Liverpool", status: "live",
    homeScore: 2, awayScore: 1, elapsedTime: "67'"
  };
  const result = api.mergeApiMatchSnapshot(target, fresh);
  assert.equal(result.status, "live");
  assert.equal(result.homeScore, 2);
  assert.equal(result.awayScore, 1);
  assert.equal(result.elapsedTime, "67'");
  assert.equal(result.sourceMatchId, "4672508");
});

test("does not merge a different API event or league into a cached detail snapshot", () => {
  const api = loadPlugin();
  const target = { id: "api:eng.1:1", apiLeague: "eng.1", apiEventId: "1", status: "upcoming" };
  const wrongEvent = { id: "api:eng.1:2", apiLeague: "eng.1", apiEventId: "2", status: "live" };
  const wrongLeague = { id: "api:esp.1:1", apiLeague: "esp.1", apiEventId: "1", status: "live" };
  assert.equal(api.mergeApiMatchSnapshot(target, wrongEvent).status, "upcoming");
  assert.equal(api.mergeApiMatchSnapshot(target, wrongLeague).status, "upcoming");
});

test("orders home fixtures as live, upcoming, postponed, then finished", () => {
  const api = loadPlugin();
  const input = [
    { id: "finished", status: "finished", date: "2026-11-29", kickoff: "12:00" },
    { id: "upcoming-late", status: "upcoming", date: "2026-11-30", kickoff: "20:00" },
    { id: "cancelled", status: "cancelled", date: "2026-11-29", kickoff: "11:00" },
    { id: "live-late", status: "live", date: "2026-11-29", kickoff: "19:00" },
    { id: "upcoming-early", status: "upcoming", date: "2026-11-29", kickoff: "17:00" },
    { id: "upcoming-middle", status: "scheduled", date: "2026-11-29", kickoff: "18:00" },
    { id: "live-early", status: "live", date: "2026-11-29", kickoff: "15:00" }
  ];
  assert.deepEqual(
    api.sortMatchesByStatus(input).map(match => match.id),
    ["live-early", "live-late", "upcoming-early", "upcoming-middle", "upcoming-late", "cancelled", "finished"]
  );
  assert.deepEqual(input.map(match => match.id), [
    "finished", "upcoming-late", "cancelled", "live-late", "upcoming-early", "upcoming-middle", "live-early"
  ]);
});

test("supports a test-only live source switch", () => {
  assert.equal(loadPlugin().sourceMode(), "auto");
  assert.equal(loadPlugin({ source: "仅 jrs" }).sourceMode(), "jrs");
  assert.equal(loadPlugin({ source: "仅 88" }).sourceMode(), "88");
});

test("matches ESPN fixtures to jrs steam ids by teams, league and date", () => {
  const api = loadPlugin();
  const raw = [
    "document.write('<ul class=\"item play hot\" data-lid=\"4614433,1,4614433\">');",
    "document.write('  <li class=\"lab_events\"><span class=\"name\">英超 </span></li>');",
    "document.write('  <li class=\"lab_time\">11-29 20:00</li>');",
    "document.write('  <li class=\"lab_team_home\"><strong class=\"name\">埃弗顿</strong></li>');",
    "document.write('  <li class=\"lab_team_away\"><strong class=\"name\">利物浦</strong></li>');",
    "document.write('  <a href=\"' + getPlayUrl(\"line1\", \"827852\") + '\"></a>');",
    "document.write('</ul>');"
  ].join("");
  const items = api.jrsParseIndex(raw);
  assert.equal(items.length, 1);
  assert.equal(items[0].steamId, "827852");
  const liveMatch = { home: { name: "Everton" }, away: { name: "Liverpool" }, league: "Premier League", matchDate: "2026-11-29", kickoff: "20:00" };
  assert.equal(api.jrsFindMatch(items, liveMatch, "eng.1").steamId, "827852");
  assert.equal(api.jrsFindMatch(items, { ...liveMatch, matchDate: "2026-11-30" }, "eng.1").steamId, "827852");
  assert.equal(api.jrsFindMatch(items, { ...liveMatch, matchDate: "2026-12-02" }, "eng.1"), null);
  assert.equal(api.jrsFindMatch(items, { ...liveMatch, home: { name: "Arsenal" }, away: { name: "Chelsea" } }, "eng.1"), null);
});

test("matches jrs latin-prefixed Chinese club names", () => {
  const api = loadPlugin();
  assert.equal(api.sameTeamName("RB Leipzig", "RB莱比锡"), true);
  assert.equal(api.sameTeamName("SC Freiburg", "弗赖堡"), true);
  assert.equal(api.sameTeamName("RB Leipzig", "弗赖堡"), false);
});


test("matches JRS U17 fixtures when team age is supplied by the competition context", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Serbia U17" }, away: { name: "France U17" },
    league: "U17世界杯", matchDate: "2026-12-04", kickoff: "19:00"
  };
  const items = [{
    id: "828263", steamId: "828263",
    home: "塞尔维亚", away: "法国",
    league: "U17世界杯", time: "12-04 19:00"
  }];
  const diagnostics = {};
  const selected = api.jrsFindMatch(items, liveMatch, "fifa.world.u17", diagnostics);
  assert.equal(selected && selected.steamId, "828263");
  assert.equal(diagnostics.reason, "matched");
  assert.equal(diagnostics.matchType, "normal-both-teams-time");
});

test("does not match JRS youth fixtures to senior or different-age competitions", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Serbia U17" }, away: { name: "France U17" },
    league: "U17世界杯", matchDate: "2026-12-04", kickoff: "19:00"
  };
  const base = { time: "12-04 19:00" };
  assert.equal(api.jrsFindMatch([
    { ...base, id: "senior", home: "塞尔维亚", away: "法国", league: "世界杯" }
  ], liveMatch, "fifa.world.u17"), null);
  assert.equal(api.jrsFindMatch([
    { ...base, id: "u20", home: "塞尔维亚", away: "法国", league: "U20世界杯" }
  ], liveMatch, "fifa.world.u17"), null);
});

test("matches JRS youth fixtures when source team names explicitly include the same age", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Serbia U17" }, away: { name: "France U17" },
    league: "U17世界杯", matchDate: "2026-12-04", kickoff: "19:00"
  };
  const selected = api.jrsFindMatch([
    { id: "explicit", home: "塞尔维亚U17", away: "法国U17",
      league: "世界杯", time: "12-04 19:00" }
  ], liveMatch, "fifa.world.u17");
  assert.equal(selected && selected.id, "explicit");
});

test("matches JRS fixtures when either one of the two teams matches on either side", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Toulouse" }, away: { name: "Stade Rennais" },
    league: "French Ligue 1", matchDate: "2026-11-30", kickoff: "00:15"
  };
  const items = [
    { id: "827864", steamId: "827864", home: "雷恩", away: "里尔", league: "法甲", time: "11-30 00:15" }
  ];
  const diagnostics = {};
  const selected = api.jrsFindMatch(items, liveMatch, "fra.1", diagnostics);
  assert.equal(selected && selected.steamId, "827864");
  assert.equal(diagnostics.reason, "matched");
  assert.equal(diagnostics.matchType, "normal-one-team-time");
  assert.equal(diagnostics.matchDirection, "away-team-only");
});

test("matches a single JRS team regardless of whether it is home or away", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Toulouse" }, away: { name: "Stade Rennais" },
    league: "French Ligue 1", matchDate: "2026-11-30", kickoff: "00:15"
  };
  const items = [
    { id: "1", home: "图卢兹", away: "里尔", league: "法甲", time: "11-30 00:15" }
  ];
  const diagnostics = {};
  assert.equal(api.jrsFindMatch(items, liveMatch, "fra.1", diagnostics).id, "1");
  assert.equal(diagnostics.matchDirection, "home-team-only");
});

test("accepts one-team JRS matches shifted by a day with the same league, rejects beyond two days", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Toulouse" }, away: { name: "Stade Rennais" },
    league: "French Ligue 1", matchDate: "2026-11-30", kickoff: "00:15"
  };
  const diagnostics = {};
  const selected = api.jrsFindMatch([
    { id: "1", home: "雷恩", away: "里尔", league: "法甲", time: "12-01 00:15" }
  ], liveMatch, "fra.1", diagnostics);
  assert.equal(selected && selected.id, "1");
  assert.equal(diagnostics.matchType, "shifted-one-team-league");
  assert.equal(api.jrsFindMatch([
    { id: "2", home: "雷恩", away: "里尔", league: "法甲", time: "12-03 00:15" }
  ], liveMatch, "fra.1"), null);
});

test("rejects ambiguous one-team JRS candidates at the same kickoff", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Toulouse" }, away: { name: "Stade Rennais" },
    league: "French Ligue 1", matchDate: "2026-11-30", kickoff: "00:15"
  };
  const diagnostics = {};
  const selected = api.jrsFindMatch([
    { id: "1", home: "雷恩", away: "里尔", league: "法甲", time: "11-30 00:15" },
    { id: "2", home: "雷恩", away: "南特", league: "法甲", time: "11-30 00:15" }
  ], liveMatch, "fra.1", diagnostics);
  assert.equal(selected, null);
  assert.equal(diagnostics.reason, "ambiguous-candidates");
});

test("prefers a dual-team JRS match over a one-team candidate", () => {
  const api = loadPlugin();
  const liveMatch = {
    home: { name: "Toulouse" }, away: { name: "Stade Rennais" },
    league: "French Ligue 1", matchDate: "2026-11-30", kickoff: "00:15"
  };
  const selected = api.jrsFindMatch([
    { id: "single", home: "图卢兹", away: "里尔", league: "法甲", time: "11-30 00:15" },
    { id: "both", home: "雷恩", away: "图卢兹", league: "法甲", time: "11-30 00:15" }
  ], liveMatch, "fra.1");
  assert.equal(selected && selected.id, "both");
});


test("matches 88 fixtures when either ESPN team appears on either source side", () => {
  const api = loadPlugin();
  const match = {
    home: "Toulouse", away: "Stade Rennais",
    league: "French Ligue 1", date: "2026-11-30", kickoff: "00:15"
  };
  const diagnostics = {};
  const selected = api.find88SourceMatch(match, [
    { id: "827864", home: "雷恩", away: "里尔", league: "法甲", date: "2026-11-30", kickoff: "00:15" }
  ], diagnostics);
  assert.equal(selected && selected.id, "827864");
  assert.equal(diagnostics.matchType, "one-team");
  assert.equal(diagnostics.matchDirection, "away-team-only");
});

test("matches a single 88 team on the source away side", () => {
  const api = loadPlugin();
  const match = {
    home: "Toulouse", away: "Stade Rennais",
    league: "French Ligue 1", date: "2026-11-30", kickoff: "00:15"
  };
  const diagnostics = {};
  const selected = api.find88SourceMatch(match, [
    { id: "827865", home: "里尔", away: "图卢兹", league: "法甲", date: "2026-11-30", kickoff: "00:15" }
  ], diagnostics);
  assert.equal(selected && selected.id, "827865");
  assert.equal(diagnostics.matchDirection, "home-team-only");
});

test("rejects ambiguous 88 one-team candidates and candidates outside kickoff tolerance", () => {
  const api = loadPlugin();
  const match = {
    home: "Toulouse", away: "Stade Rennais",
    league: "French Ligue 1", date: "2026-11-30", kickoff: "00:15"
  };
  const diagnostics = {};
  const ambiguous = api.find88SourceMatch(match, [
    { id: "1", home: "雷恩", away: "里尔", league: "法甲", date: "2026-11-30", kickoff: "00:15" },
    { id: "2", home: "雷恩", away: "南特", league: "法甲", date: "2026-11-30", kickoff: "00:15" }
  ], diagnostics);
  assert.equal(ambiguous, null);
  assert.equal(diagnostics.reason, "ambiguous-team-candidates");
  assert.equal(api.find88SourceMatch(match, [
    { id: "3", home: "雷恩", away: "里尔", league: "法甲", date: "2026-11-30", kickoff: "00:40" }
  ]), null);
});

test("prefers an 88 dual-team match over a single-team candidate", () => {
  const api = loadPlugin();
  const match = {
    home: "Toulouse", away: "Stade Rennais",
    league: "French Ligue 1", date: "2026-11-30", kickoff: "00:15"
  };
  const selected = api.find88SourceMatch(match, [
    { id: "1001", home: "图卢兹", away: "里尔", league: "法甲", date: "2026-11-30", kickoff: "00:15" },
    { id: "1002", home: "雷恩", away: "图卢兹", league: "法甲", date: "2026-11-30", kickoff: "00:15" }
  ]);
  assert.equal(selected && selected.id, "1002");
});


test("builds the league catalog from ESPN mappings without requesting the remote leagues endpoint", async () => {
  let requests = 0;
  const context = {
    module: { exports: {} },
    host: {
      error: (code, message) => Object.assign(new Error(message), { code }),
      http: { request: async () => { requests++; return { status: 200, body: "" }; } },
      settings: {},
      log: () => {}
    }
  };
  vm.runInNewContext(pluginSource, context, { filename: "football-live-main.js" });
  const leagues = await context.module.exports.__test.scoreLeagues();
  assert.ok(leagues.some((league) => league.slug === "fifa.world.u17" && league.name === "U17世界杯"));
  assert.ok(leagues.some((league) => league.slug === "fifa.world.u20" && league.name === "U20世界杯"));
  assert.equal(requests, 0);
});

test("accepts an 88 fixture when at least one reliable dimension matches (date only)", () => {
  const api = loadPlugin();
  const diagnostics = {};
  const selected = api.find88SourceMatch(
    { home: "Mexico U17", away: "Argentina U17", date: "2026-12-01", kickoff: "18:00" },
    [{ id: "7001", home: "Japan U17", away: "Korea Republic U17", date: "2026-12-01", kickoff: "20:30" }],
    diagnostics
  );
  assert.equal(selected && selected.id, "7001");
  assert.equal(diagnostics.matchedDimensions, 2);
});

test("accepts an 88 fixture when kickoff time is the only matching dimension", () => {
  const api = loadPlugin();
  const diagnostics = {};
  const selected = api.find88SourceMatch(
    { home: "Mexico U17", away: "Argentina U17", date: "2026-11-28", kickoff: "18:00" },
    [{ id: "7002", home: "Japan U17", away: "Korea Republic U17", date: "2026-12-01", kickoff: "18:00" }],
    diagnostics
  );
  assert.equal(selected && selected.id, "7002");
  assert.equal(diagnostics.matchedDimensions, 1);
});


test("migrates the legacy source selector and allows independent JRS/88/Migu switches", () => {
  assert.equal(JSON.stringify(loadPlugin({}).sourceProvidersEnabled()), JSON.stringify({ jrs: true, source88: true, migu: true, xixi: true, kafei: true }));
  assert.equal(JSON.stringify(loadPlugin({ source: "仅 jrs" }).sourceProvidersEnabled()), JSON.stringify({ jrs: true, source88: false, migu: true, xixi: true, kafei: true }));
  assert.equal(JSON.stringify(loadPlugin({ source: "仅 88" }).sourceProvidersEnabled()), JSON.stringify({ jrs: false, source88: true, migu: true, xixi: true, kafei: true }));
  assert.equal(JSON.stringify(loadPlugin({ jrsEnabled: "关闭", source88Enabled: "开启" }).sourceProvidersEnabled()),
    JSON.stringify({ jrs: false, source88: true, migu: true, xixi: true, kafei: true }));
  assert.equal(JSON.stringify(loadPlugin({ jrsEnabled: "开启", source88Enabled: "关闭", miguEnabled: "关闭" }).sourceProvidersEnabled()),
    JSON.stringify({ jrs: true, source88: false, migu: false, xixi: true, kafei: true }));
});

test("normalizes English team names for the legacy detail entry point", () => {
  const api = loadPlugin();
  const match = api.localizedLiveMatchInfo({
    home: { name: "Manchester United", logo: "home.png", sourceId: "espn-home" },
    away: { name: "Coventry City", abbreviation: "COV" },
    league: "FA Cup"
  });
  assert.equal(match.home.name, "曼联");
  assert.equal(match.away.name, "考文垂");
  assert.equal(match.home.logo, "home.png");
  assert.equal(match.home.sourceId, "espn-home");
  assert.equal(match.away.abbreviation, "COV");
});

test("maps ESPN English full names to Chinese before matching JRS, 88 and Migu", () => {
  const api = loadPlugin();
  const espnMatch = {
    home: { name: "Manchester United", sourceId: "espn-home-1", abbreviation: "MUN" },
    away: { name: "Coventry City", sourceId: "espn-away-2", abbreviation: "COV" },
    league: "英格兰足总杯", leagueSlug: "eng.fa",
    date: "2026-12-06", kickoff: "20:00", status: "live"
  };
  const matches = [
    { provider: "jrs", id: "828999", steamId: "828999",
      home: "曼联", away: "考文垂", league: "英格兰足总杯", time: "12-06 20:00" },
    { provider: "88", id: "4672999", home: "曼联", away: "考文垂",
      league: "英格兰足总杯", date: "2026-12-06", kickoff: "20:00", sourceLeagueSlug: "eng.fa" },
    { provider: "migu", id: "900001", mgdbId: "900001",
      home: "曼彻斯特联", away: "考文垂城", league: "英格兰足总杯",
      sourceLeagueName: "英格兰足总杯", date: "2026-12-06", kickoff: "20:00" }
  ];
  const result = api.matchLiveEvent(espnMatch, matches, { jrs: true, source88: true, migu: true, xixi: true });
  assert.equal(result.matched, true);
  assert.equal(result.eventId, "jrs:828999;88:4672999;migu:900001");
  assert.deepEqual(Array.from(result.providers), ["jrs", "88", "migu"]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.teamNames)), { home: "曼联", away: "考文垂" });
  assert.deepEqual(JSON.parse(JSON.stringify(result.diagnostics.inputEnglishTeams)),
    ["Manchester United", "Coventry City"]);
  assert.deepEqual(JSON.parse(JSON.stringify(result.diagnostics.mappedChineseTeams)), ["曼联", "考文垂"]);
});

test("matches ESPN fixtures independently against JRS and 88 and returns both adapters", () => {
  const api = loadPlugin();
  const espnMatch = {
    home: { name: "Everton" }, away: { name: "Liverpool" },
    league: "英超", leagueSlug: "eng.1", date: "2026-11-29", kickoff: "20:00",
    status: "live", homeScore: 1, awayScore: 0
  };
  const matches = [
    { provider: "jrs", id: "827852", steamId: "827852", home: "埃弗顿", away: "利物浦", league: "英超", time: "11-29 20:00" },
    { provider: "88", id: "4672508", home: "埃弗顿", away: "利物浦", league: "英超", date: "2026-11-29", kickoff: "20:00", sourceLeagueSlug: "eng.1" }
  ];
  const result = api.matchLiveEvent(espnMatch, matches, { jrs: true, source88: true });
  assert.equal(result.matched, true);
  assert.equal(result.eventId, "jrs:827852;88:4672508");
  assert.deepEqual(Array.from(result.providers), ["jrs", "88"]);
  const jrsOnly = api.matchLiveEvent(espnMatch, matches, { jrs: true, source88: false });
  assert.equal(jrsOnly.eventId, "jrs:827852");
  const source88Only = api.matchLiveEvent(espnMatch, matches, { jrs: false, source88: true });
  assert.equal(source88Only.eventId, "88:4672508");
});

test("publishes the native live protocol manifest and all required entry points", () => {
  const manifest = JSON.parse(readFileSync(new URL("../sources/com.eric.idj.footballlive/manifest.json", import.meta.url), "utf8"));
  assert.equal(manifest.type, "live");
  assert.deepEqual(Array.from(manifest.capabilities).sort(),
    ["getChannels", "getLeagueCatalog", "getMatches", "getStatus", "localizeTeams", "matchEvent", "resolve"].sort());
  for (const method of manifest.capabilities) {
    assert.ok(pluginSource.includes(method + "("), method + " entry point missing");
  }
});

test("forceRefresh bypasses the cached finished replay index", async () => {
  let requests = 0;
  const api = loadPlugin({}, async () => {
    requests += 1;
    return {
      status: 200,
      body: JSON.stringify({ code: 200, data: [{
        match_id: "9001", league_name: "英超", home_team: "阿森纳",
        away_team: "切尔西", start_time: "2026-12-27 20:00:00"
      }] })
    };
  });
  const request = { protocol: 1, date: "2026-12-27", status: "finished" };
  const first = await api.getMatches(request);
  assert.equal(first.matches.length, 1);
  assert.equal(requests, 1);

  await api.getMatches(request);
  assert.equal(requests, 1, "ordinary refresh should reuse the 10-minute cache");

  await api.getMatches({ ...request, forceRefresh: true });
  assert.equal(requests, 2, "manual forceRefresh should request a fresh replay index");
});

test("forceRefresh bypasses cached live-provider match indexes", async () => {
  let requests = 0;
  const api = loadPlugin({}, async () => {
    requests += 1;
    return { status: 200, body: "" };
  });
  const request = {
    protocol: 1, date: "2026-12-27", status: "finished", liveFallback: true
  };

  await api.getMatches(request);
  const firstRequestCount = requests;
  assert.ok(firstRequestCount > 0, "initial lookup should request live indexes");

  await api.getMatches(request);
  assert.equal(requests, firstRequestCount, "ordinary lookup should reuse live index caches");

  await api.getMatches({ ...request, forceRefresh: true });
  assert.ok(requests > firstRequestCount, "forceRefresh should reload live-provider indexes");
});

test("uses live provider discovery instead of coffee recordings during post-match grace", async () => {
  const requests = [];
  const api = loadPlugin({}, async (request) => {
    requests.push(request);
    return { status: 200, body: "" };
  });
  const result = await api.getMatches({
    protocol: 1,
    date: "2026-12-27",
    status: "finished",
    liveFallback: true
  });

  assert.ok(requests.length > 0, "grace-period lookup should query live provider indexes");
  assert.equal(
    requests.some((request) => JSON.stringify(request).includes("/api/v1/recordings")),
    false,
    "grace-period lookup must not switch to the VOD recordings index"
  );
  assert.equal(result.providers.kafei, undefined);
});

test("matches finished ESPN matches to coffee replay recordings", () => {
  const api = loadPlugin();
  const espn = { home: { name: "Arsenal" }, away: { name: "Chelsea" },
    date: "2026-12-27", kickoff: "20:00", league: "英超", leagueSlug: "eng.1", status: "finished" };
  const matches = [
    { id: "9001", kafeiId: "9001", provider: "kafei", league: "英超", sourceLeagueName: "英超",
      home: "阿森纳", away: "切尔西", date: "2026-12-27", kickoff: "20:00", status: "finished" },
    { id: "9002", kafeiId: "9002", provider: "kafei", league: "英超", sourceLeagueName: "英超",
      home: "利物浦", away: "切尔西", date: "2026-12-27", kickoff: "20:00", status: "finished" }
  ];
  const result = api.matchLiveEvent(espn, matches,
    { jrs: true, source88: true, migu: true, xixi: true, kafei: true });
  assert.equal(result.matched, true);
  assert.equal(result.eventId, "kafei:9001");
  const live = api.matchLiveEvent({ ...espn, status: "live" }, matches,
    { jrs: false, source88: false, migu: false, xixi: false, kafei: true });
  assert.equal(live.matched, false);
});
