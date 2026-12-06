'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dataPath = path.join(root, 'data/football-leagues-zh.json');
const mainPath = path.join(root, 'sources/com.eric.idj.footballlive/main.js');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
assert(data.schemaVersion === 1, 'Unsupported football league map schemaVersion');
assert(data.leagues && typeof data.leagues === 'object' && !Array.isArray(data.leagues),
  'Missing or invalid leagues');
assert(data.aliases && typeof data.aliases === 'object' && !Array.isArray(data.aliases),
  'Missing or invalid aliases');
assert(Array.isArray(data.sourceCategories), 'Missing sourceCategories');
assert(data.sourceCategoryLabels && typeof data.sourceCategoryLabels === 'object' && !Array.isArray(data.sourceCategoryLabels),
  'Missing or invalid sourceCategoryLabels');
assert(Array.isArray(data.leagueNamePrefixes) && data.leagueNamePrefixes.every(x => typeof x === 'string' && x.trim()),
  'Missing or invalid leagueNamePrefixes');
assert(data.sourceAliases && typeof data.sourceAliases === 'object' && !Array.isArray(data.sourceAliases),
  'Missing or invalid sourceAliases');
for (const [id, aliases] of Object.entries(data.sourceAliases)) {
  assert(id && Array.isArray(aliases) && aliases.every(x => typeof x === 'string' && x.trim()),
    'Invalid source aliases: ' + id);
}
for (const [slug, item] of Object.entries(data.leagues)) {
  assert(/^[a-z0-9]+(?:\.[a-z0-9]+)+$/i.test(slug), 'Invalid ESPN league slug: ' + slug);
  assert(item && typeof item.name === 'string' && item.name.trim(), 'Missing league name: ' + slug);
  assert(typeof item.region === 'string' && item.region.trim(), 'Missing league region: ' + slug);
  assert(item.aliases === undefined || (Array.isArray(item.aliases) &&
    item.aliases.every(x => typeof x === 'string' && x.trim())), 'Invalid league aliases: ' + slug);
}
for (const [alias, name] of Object.entries(data.aliases)) {
  assert(alias && typeof name === 'string' && name.trim(), 'Invalid league alias: ' + alias);
}
const sourceCategoryIds = new Set();
for (const slug of data.sourceCategories) {
  assert(data.leagues[slug], 'Unknown source category league slug: ' + slug);
  const label = data.sourceCategoryLabels[slug];
  assert(label && typeof label.id === 'string' && label.id.trim() &&
    typeof label.name === 'string' && label.name.trim(), 'Missing source category label: ' + slug);
  sourceCategoryIds.add(label.id);
}
for (const id of Object.keys(data.sourceAliases)) {
  assert(sourceCategoryIds.has(id), 'Source aliases reference unknown category: ' + id);
}
const canonicalNames = new Set(Object.values(data.leagues).map(item => item.name));
for (const [alias, name] of Object.entries(data.aliases)) {
  assert(canonicalNames.has(name), 'Alias points to unknown canonical league name: ' + alias);
}

const generated = [
  '// BEGIN GENERATED FOOTBALL LEAGUE DATA — edit data/football-leagues-zh.json instead.',
  'const FOOTBALL_LEAGUE_CONFIG = ' + JSON.stringify(data) + ';',
  'const LEAGUE_CHINESE_NAMES = Object.create(null);',
  'Object.keys(FOOTBALL_LEAGUE_CONFIG.leagues).forEach(function (slug) {',
  '  LEAGUE_CHINESE_NAMES[slug] = FOOTBALL_LEAGUE_CONFIG.leagues[slug].name;',
  '});',
  'Object.keys(FOOTBALL_LEAGUE_CONFIG.aliases).forEach(function (alias) {',
  '  LEAGUE_CHINESE_NAMES[alias] = FOOTBALL_LEAGUE_CONFIG.aliases[alias];',
  '});',
  'const LEAGUE_ALIAS_NAMES = FOOTBALL_LEAGUE_CONFIG.aliases;',
  "const LEAGUES = [{ id: 'all', name: '全部足球' }].concat(",
  '  FOOTBALL_LEAGUE_CONFIG.sourceCategories.map(function (slug) {',
  '    const label = FOOTBALL_LEAGUE_CONFIG.sourceCategoryLabels[slug];',
  '    const league = FOOTBALL_LEAGUE_CONFIG.leagues[slug];',
  '    return label || (league ? { id: league.name, name: league.name } : null);',
  '  }).filter(Boolean)',
  ');',
  '// END GENERATED FOOTBALL LEAGUE DATA'
].join('\n');

const current = fs.readFileSync(mainPath, 'utf8');
const begin = '// BEGIN GENERATED FOOTBALL LEAGUE DATA';
const end = '// END GENERATED FOOTBALL LEAGUE DATA';
const startAt = current.indexOf(begin);
const endAt = current.indexOf(end, startAt);
assert(startAt >= 0 && endAt > startAt, 'Generated league data markers are missing');
const next = current.slice(0, startAt) + generated + current.slice(endAt + end.length);
if (process.argv.includes('--check')) {
  assert(current === next, 'main.js is stale; run node scripts/build-football-league-map.mjs');
  process.stdout.write('Football league map is up to date.\n');
} else {
  fs.writeFileSync(mainPath, next);
  process.stdout.write('Generated football league map in main.js.\n');
}
