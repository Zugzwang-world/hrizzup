#!/usr/bin/env node
// build-facets.mjs - merges the facet records (catalog/facets/*.json) into the library.
//
// Usage (from the indie-kit folder), after tools/build-index.mjs:
//   node tools/build-facets.mjs                    merge into index.json
//   node tools/build-facets.mjs --index <path>     merge into another copy of the index
//
// Writes:
//   catalog/facets.json    {generated, vocabulary, taxonomy:{category:{slug:{description,count}}}, items:{id:record}}
//   index.json             a `facets` object on every component that has a valid record, a stale one removed,
//                          and the top-level `taxonomy` {category:{slug:description}}; nothing else changes
//   catalog/TAXONOMY.md    the sub-category tree and one table per facet, with counts
// A record with an error is reported and left out. A missing category, a missing record or a file
// that is not valid JSON yet never stops the merge. Running it twice gives the same index.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOCAB, idsOnDisk, checkFacets } from './check-facets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const facetDir = path.join(root, 'catalog', 'facets');
const rel = (f) => path.relative(root, f);

// ---------- options ----------
let indexPath = path.join(root, 'index.json');
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--index' && args[i + 1]) indexPath = path.resolve(args[++i]);
  else if (args[i].startsWith('--index=') && args[i].length > 8) indexPath = path.resolve(args[i].slice(8));
  else {
    console.error(`unknown option ${args[i]}; usage: node tools/build-facets.mjs [--index <path>]`);
    process.exit(2);
  }
}

// ---------- the index (read first: if it cannot be read, nothing is written) ----------
let indexText;
let index;
try {
  indexText = fs.readFileSync(indexPath, 'utf8');
  index = JSON.parse(indexText);
} catch (e) {
  console.error(`cannot use ${indexPath}: ${e.message}. Nothing was written.`);
  process.exit(1);
}
if (!index || typeof index !== 'object' || !Array.isArray(index.components)) {
  console.error(`${indexPath} has no "components" list. Nothing was written.`);
  process.exit(1);
}
const sameLayout = JSON.stringify(index, null, 2) + '\n' === indexText;

// ---------- check, on files that stayed still while they were checked ----------
// Other writers may be changing the facet files, so read them before and after the check
// and try again (three times at most) until both readings are the same.
const readAll = () => {
  const out = new Map();
  if (!fs.existsSync(facetDir)) return out;
  for (const f of fs.readdirSync(facetDir).filter((x) => x.endsWith('.json')).sort()) {
    const full = path.join(facetDir, f);
    try { out.set(full, fs.readFileSync(full, 'utf8')); } catch { /* removed meanwhile */ }
  }
  return out;
};
const same = (a, b) => a.size === b.size && [...a].every(([f, t]) => b.get(f) === t);
let before = readAll();
let check = checkFacets();
let files = readAll();
let stable = same(before, files);
for (let i = 0; i < 3 && !stable; i++) {
  before = files;
  check = checkFacets();
  files = readAll();
  stable = same(before, files);
}
for (const e of check.errors) console.log(`ERROR ${e}`);

// ---------- valid records ----------
// A record's errors start with "<file> <id>: ". When two files hold a record for the same id,
// the check reports the later one, so the first one wins.
const valid = new Map(); // id -> record
let leftOut = 0;
let unchecked = 0;
for (const [file, text] of files) {
  let data;
  try { data = JSON.parse(text); } catch { continue; }
  const items = data && data.items;
  if (!items || typeof items !== 'object' || Array.isArray(items)) continue;
  const fileErrors = check.errors.filter((e) => e.startsWith(`${rel(file)} `));
  for (const [id, record] of Object.entries(items)) {
    const prefix = `${rel(file)} ${id}: `;
    const hasError = fileErrors.some((e) => e.startsWith(prefix));
    // If the files kept changing, take only a record the check saw exactly as it is now.
    const wasChecked = stable
      || (check.covered.get(id) === file && JSON.stringify(check.records[id]) === JSON.stringify(record));
    const usable = !hasError && wasChecked && check.ids.has(id) && record && typeof record === 'object' && !valid.has(id);
    if (!usable) {
      leftOut += 1;
      if (!hasError) unchecked += 1;
      continue;
    }
    valid.set(id, record);
  }
}
const ids = [...valid.keys()].sort();

// ---------- taxonomy ----------
const taxonomy = {}; // category -> slug -> {description, count}
for (const cat of Object.keys(check.subcats).sort()) {
  const list = check.subcats[cat];
  if (!list.size) continue;
  taxonomy[cat] = {};
  for (const [slug, desc] of list) taxonomy[cat][slug] = { description: typeof desc === 'string' ? desc : '', count: 0 };
}
for (const id of ids) {
  const entry = taxonomy[id.split('/')[0]]?.[valid.get(id).subcategory];
  if (entry) entry.count += 1;
}
const withList = Object.keys(taxonomy).length;

// ---------- catalog/facets.json ----------
const items = {};
for (const id of ids) items[id] = valid.get(id);
const facetsDoc = { generated: new Date().toISOString(), vocabulary: { ...VOCAB, sound: [true, false] }, taxonomy, items };
const write = (file, text) => {
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
};
fs.mkdirSync(path.join(root, 'catalog'), { recursive: true });
write(path.join(root, 'catalog', 'facets.json'), JSON.stringify(facetsDoc, null, 2) + '\n');

// ---------- the index ----------
// Written the way tools/build-index.mjs writes it: two spaces, a final newline, keys in their order.
// `facets` keeps its place in an entry that already has it and goes last in one that does not;
// `taxonomy` does the same at the top level, so a second run changes nothing.
let merged = 0;
const noRecord = [];
const inIndex = new Set();
for (const c of index.components) {
  if (!c || typeof c !== 'object') continue;
  if (typeof c.id === 'string') inIndex.add(c.id);
  const record = typeof c.id === 'string' ? valid.get(c.id) : undefined;
  if (record) {
    c.facets = record;
    merged += 1;
  } else {
    delete c.facets;
    noRecord.push(String(c.id));
  }
}
const flat = {};
for (const [cat, subs] of Object.entries(taxonomy)) {
  flat[cat] = {};
  for (const [slug, v] of Object.entries(subs)) flat[cat][slug] = v.description;
}
index.taxonomy = flat;
const newText = JSON.stringify(index, null, 2) + '\n';
if (newText !== indexText) write(indexPath, newText);

// ---------- catalog/TAXONOMY.md ----------
const clean = (s) => String(s ?? '').replace(/\s*\u2014\s*/g, ', ').replace(/\s+/g, ' ').trim();
const cell = (s) => clean(s).replace(/\|/g, '\\|');
const total = index.components.length;
const perCat = {}; // category -> {all, merged}
for (const c of index.components) {
  if (!c || typeof c.id !== 'string') continue;
  const cat = c.id.split('/')[0];
  const row = (perCat[cat] ||= { all: 0, merged: 0 });
  row.all += 1;
  if (valid.has(c.id)) row.merged += 1;
}
let md = '# Taxonomy\n\n'
  + 'The second layer of categorisation: the sub-categories of every category and the values of every facet, each with the number of components that carry it. [FACETS.md](../FACETS.md) says what each value means.\n'
  + `Generated by \`node tools/build-facets.mjs\`; do not edit by hand. ${merged} of ${total} components have a facet record.\n`;
md += '\n## Sub-categories\n';
for (const cat of [...new Set([...Object.keys(perCat), ...Object.keys(taxonomy)])].sort()) {
  const row = perCat[cat] || { all: 0, merged: 0 };
  md += `\n### ${cat} (${row.merged} of ${row.all} components have a record)\n\n`;
  if (!taxonomy[cat]) {
    md += 'No sub-category list yet.\n';
    continue;
  }
  for (const [slug, v] of Object.entries(taxonomy[cat])) md += `- \`${slug}\` (${v.count}): ${clean(v.description)}\n`;
}
md += '\n## Facets\n';
const table = (name, values, pick, note = '') => {
  md += `\n### ${name}\n\n${note}| Value | Components |\n|---|---|\n`;
  for (const value of values) {
    let n = 0;
    for (const id of ids) if (inIndex.has(id) && pick(valid.get(id), value)) n += 1;
    md += `| \`${cell(value)}\` | ${n} |\n`;
  }
};
for (const name of ['role', 'era']) table(name, VOCAB[name], (r, v) => r[name] === v);
table('mood', VOCAB.mood, (r, v) => Array.isArray(r.mood) && r.mood.includes(v), 'A component has one to three moods, so these add up to more than the number of components.\n\n');
for (const name of ['palette', 'size', 'interactivity', 'motion']) table(name, VOCAB[name], (r, v) => r[name] === v);
table('sound', [true, false], (r, v) => r.sound === v);
md += '\n## Components with no record\n\n';
if (!noRecord.length) md += 'None: every component has a facet record.\n';
else if (noRecord.length < 40) {
  md += `${noRecord.length} of ${total} components have no valid facet record yet:\n\n`;
  for (const id of [...noRecord].sort()) md += `- \`${id}\`\n`;
} else {
  const byCat = {};
  for (const id of noRecord) byCat[id.split('/')[0]] = (byCat[id.split('/')[0]] || 0) + 1;
  md += `${noRecord.length} of ${total} components have no valid facet record yet. By category: `
    + `${Object.keys(byCat).sort().map((c) => `${c} ${byCat[c]}`).join(', ')}. `
    + 'List them with `node tools/check-facets.mjs --missing all`.\n';
}
write(path.join(root, 'catalog', 'TAXONOMY.md'), md);

// ---------- report ----------
if (!stable) console.log(`note: the facet files kept changing during the run, so ${unchecked} record(s) the check did not see were left out; run it again`);
if (!sameLayout) console.log(`note: ${indexPath} was not laid out the way build-index writes it; it now is`);
const notInIndex = ids.filter((id) => !inIndex.has(id)).length;
if (notInIndex) console.log(`note: ${notInIndex} valid record(s) are for components that are not in the index yet; run tools/build-index.mjs first`);
const notOnDisk = [...inIndex].filter((id) => !idsOnDisk().has(id)).length;
if (notOnDisk) console.log(`note: ${notOnDisk} index entr${notOnDisk === 1 ? 'y has' : 'ies have'} no component folder any more; run tools/build-index.mjs first`);
console.log(`facets: ${merged} of ${total} components merged, ${leftOut} records left out, ${withList} categories with a sub-category list`);
