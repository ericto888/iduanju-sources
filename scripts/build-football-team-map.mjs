#!/usr/bin/env node
// Build the embedded football team dictionary from the single JSON source.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = path.join(root, 'data/football-team-names-zh.json');
const mainPath = path.join(root, 'sources/com.eric.idj.footballlive/main.js');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
assert(data.schemaVersion === 1, 'Unsupported football team map schemaVersion');
for (const field of ['teamChineseNames', 'teamMatchAliases', 'fiveLeagueAliases']) {
  assert(data[field] && typeof data[field] === 'object' && !Array.isArray(data[field]),
    'Missing or invalid data field: ' + field);
}
for (const [key, value] of Object.entries(data.teamChineseNames)) {
  assert(key && typeof value === 'string' && value.trim(), 'Invalid Chinese team name: ' + key);
}
for (const [alias, canonical] of Object.entries(data.teamMatchAliases)) {
  assert(alias && typeof canonical === 'string' && canonical.trim(),
    'Invalid team alias: ' + alias);
}
for (const [canonical, aliases] of Object.entries(data.fiveLeagueAliases)) {
  assert(Array.isArray(aliases) && aliases.every(x => typeof x === 'string' && x.trim()),
    'Invalid five-league aliases: ' + canonical);
}

function normalizedTeamToken(value) {
  const raw = String(value == null ? '' : value).replace(/\s+/g, ' ').trim().toLowerCase();
  if (/^paris\s+(?:fc|football\s+club)$/.test(raw) || /^巴黎\s*fc$/.test(raw)) return 'parisfc';
  return raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/\b(kvc|ksv|kv|sv|fk|bk|sk|nk|rc|krc|fc|cf|afc|sc|club|football|soccer|the)\b/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}
const normalizedAliases = new Map();
function registerAlias(alias, canonical) {
  const token = normalizedTeamToken(alias);
  if (!token) return;
  const previous = normalizedAliases.get(token);
  assert(!previous || previous === canonical,
    'Conflicting normalized team alias "' + alias + '": ' + previous + ' vs ' + canonical);
  normalizedAliases.set(token, canonical);
}
for (const [alias, canonical] of Object.entries(data.teamMatchAliases)) registerAlias(alias, canonical);
for (const [canonical, aliases] of Object.entries(data.fiveLeagueAliases)) {
  for (const alias of aliases) {
    const token = normalizedTeamToken(alias);
    if (token && token !== canonical && !normalizedAliases.has(token)) registerAlias(alias, canonical);
  }
}
assert(data.teamChineseNames.parisfc === '巴黎FC', 'Paris FC canonical name changed');
assert(data.teamChineseNames.parissaintgermain === '巴黎圣日耳曼', 'PSG canonical name changed');
assert(data.teamMatchAliases['巴黎'] === 'parissaintgermain', 'The explicit 巴黎 alias must retain its PSG priority');
assert(data.teamMatchAliases['巴黎FC'] === 'parisfc', '巴黎FC must remain distinct from PSG');
for (const key of ['cerclebrugge', 'mechelen', 'machidazelvia', 'tokyoverdy', 'royalantwerp', 'unionsg']) {
  assert(!Object.prototype.hasOwnProperty.call(data.teamChineseNames, key),
    'Do not invent an unconfirmed Chinese name for ' + key);
}

const generated = [
  '// BEGIN GENERATED FOOTBALL TEAM DATA — edit data/football-team-names-zh.json instead.',
  'const TEAM_CHINESE_NAMES = ' + JSON.stringify(data.teamChineseNames, null, 2) + ';',
  'const TEAM_MATCH_ALIASES = ' + JSON.stringify(data.teamMatchAliases, null, 2) + ';',
  'const FIVE_LEAGUE_ALIASES = ' + JSON.stringify(data.fiveLeagueAliases, null, 2) + ';',
  'const TEAM_CHINESE_TO_KEY = Object.create(null);',
  'Object.keys(TEAM_CHINESE_NAMES).forEach(function (key) {',
  '  const chinese = TEAM_CHINESE_NAMES[key];',
  '  if (chinese && !TEAM_CHINESE_TO_KEY[chinese]) TEAM_CHINESE_TO_KEY[chinese] = key;',
  '});',
  '// END GENERATED FOOTBALL TEAM DATA'
].join('\n');

function migrateOrReplace(main) {
  const begin = '// BEGIN GENERATED FOOTBALL TEAM DATA';
  const end = '// END GENERATED FOOTBALL TEAM DATA';
  const beginAt = main.indexOf(begin);
  if (beginAt >= 0) {
    const endAt = main.indexOf(end, beginAt);
    assert(endAt >= 0, 'Generated data end marker is missing');
    return main.slice(0, beginAt) + generated + main.slice(endAt + end.length);
  }

  // One-time migration from the legacy inline maps. Keep normalization and
  // age-group algorithms in main.js; only replace static data declarations.
  const legacyStart = main.indexOf('// 统一球队字典：展示和 88 看球赛事匹配共用同一份标准名称。');
  const normalizer = main.indexOf('function normalizedTeamToken(value) {', legacyStart);
  assert(legacyStart >= 0 && normalizer > legacyStart, 'Cannot locate legacy team map section');
  let migrated = main.slice(0, legacyStart) + generated + '\n' + main.slice(normalizer);

  const oldFive = migrated.indexOf('// 2026/27 ESPN 五大联赛球队名 ↔ JRS 常见中文队名对照。');
  const aliasMerge = migrated.indexOf('// 只写入无冲突或已有明确同义关系的别名；保留前面已有的人工高优先级映射。', oldFive);
  assert(oldFive >= 0 && aliasMerge > oldFive, 'Cannot locate legacy five-league alias declaration');
  migrated = migrated.slice(0, oldFive) + migrated.slice(aliasMerge);
  return migrated;
}

const current = fs.readFileSync(mainPath, 'utf8');
const next = migrateOrReplace(current);
if (process.argv.includes('--check')) {
  assert(current === next, 'main.js is stale; run node scripts/build-football-team-map.mjs');
  process.stdout.write('Football team map is up to date.\n');
} else {
  fs.writeFileSync(mainPath, next);
  process.stdout.write('Generated football team map in main.js.\n');
}
