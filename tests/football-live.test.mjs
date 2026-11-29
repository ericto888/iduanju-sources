import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const pluginPath = fileURLToPath(new URL("../sources/com.eric.idj.footballlive/main.js", import.meta.url));
const pluginSource = readFileSync(pluginPath, "utf8").replace(
  "export default {",
  "module.exports = { __test: { targetListRows, parseMatches, normalizeTeamName, sameTeamName, find88SourceMatch, isAllowedMediaHost, isPotentiallyPlayableLink, extract88PlayerMedia },"
);

function loadPlugin() {
  const context = {
    module: { exports: {} },
    host: {
      error: (code, message) => Object.assign(new Error(message), { code }),
      http: { request: async () => ({ status: 200, body: "" }) },
      log: () => {}
    }
  };
  vm.runInNewContext(pluginSource, context, { filename: "football-live-main.js" });
  return context.module.exports.__test;
}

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

test("allows only the two observed HTTPS HLS hosts decoded from 88 sources", () => {
  const api = loadPlugin();
  assert.equal(api.isAllowedMediaHost("play.aarray.cn"), true);
  assert.equal(api.isAllowedMediaHost("hello.ooo0ooo.top"), true);
  assert.equal(api.isAllowedMediaHost("evil.ooo0ooo.top.example"), false);
  assert.equal(api.isAllowedMediaHost("pul-tenm.gkykp.com"), true);
  assert.equal(api.isAllowedMediaHost("evil.play.aarray.cn"), false);
  assert.equal(api.isAllowedMediaHost("unrelated.example"), false);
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
  assert.match(source, /episodes:\s*\[\{\s*id:\s*sourceMatchId\s*\+\s*'::'\s*\+\s*originalIndex,\s*name:\s*lineName\s*\}\]/);
  assert.doesNotMatch(source, /episodes:\s*\[\{[^}]*name:\s*''/);
});
