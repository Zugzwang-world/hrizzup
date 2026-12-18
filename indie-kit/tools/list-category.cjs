#!/usr/bin/env node
// Prints one line per component of a category, sorted by id:
//   id | name | pattern | provenance | aesthetics | tags | summary
//   node tools/list-category.cjs <category> [--ids]      (--ids: ids only)
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const cat = process.argv[2];
const idsOnly = process.argv.includes('--ids');
if (!cat) { console.error('usage: node tools/list-category.cjs <category> [--ids]'); process.exit(2); }
const dir = path.join(root, 'components', cat);
for (const slug of fs.readdirSync(dir).sort()) {
  let m;
  try { m = JSON.parse(fs.readFileSync(path.join(dir, slug, 'meta.json'), 'utf8')); } catch (e) { continue; }
  if (idsOnly) { console.log(`${cat}/${slug}`); continue; }
  console.log([`${cat}/${slug}`, m.name, m.pattern, m.provenance, (m.aesthetics || []).join(','), (m.tags || []).join(','), m.summary].join(' | '));
}
