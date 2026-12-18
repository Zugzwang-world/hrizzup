#!/usr/bin/env node
// Checks the starter collections (catalog/collections/*.json) and writes
// catalog/collections.json and catalog/COLLECTIONS.md.
//   node tools/build-collections.mjs                      check all, write both files
//   node tools/build-collections.mjs --check <file> ...   check only these files, write nothing
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOCAB, idsOnDisk } from './check-facets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'catalog', 'collections');
const SLOTS = ['header', 'sidebar', 'main', 'footer', 'overlay', 'backdrop'];
const ids = idsOnDisk();
const argv = process.argv.slice(2);
const checkOnly = argv.includes('--check');
const named = argv.filter((a) => !a.startsWith('--')).map((a) => path.resolve(a));
const files = named.length
  ? named
  : fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(dir, f))
    : [];
const errors = [];
const good = [];
for (const f of files) {
  const name = path.relative(root, f);
  let c;
  try {
    c = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (err) {
    errors.push(`${name}: not valid JSON (${err.message})`);
    continue;
  }
  const e = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug || '')) e.push('slug must be kebab-case');
  else if (path.basename(f) !== `${c.slug}.json`) e.push(`the file must be named ${c.slug}.json`);
  for (const k of ['name', 'pitch', 'for']) if (typeof c[k] !== 'string' || c[k].length < 3) e.push(`${k} is missing`);
  if (!VOCAB.era.includes(c.era)) e.push(`era "${c.era}" is not in the vocabulary`);
  if (!VOCAB.palette.includes(c.palette)) e.push(`palette "${c.palette}" is not in the vocabulary`);
  if (!Array.isArray(c.mood) || !c.mood.length || c.mood.length > 3 || c.mood.some((m) => !VOCAB.mood.includes(m))) {
    e.push('mood must be 1 to 3 values from the vocabulary');
  }
  if (!ids.has(c.template) || !String(c.template).startsWith('templates/')) e.push(`template "${c.template}" is not a template in the kit`);
  if (!ids.has(c.theme) || !String(c.theme).startsWith('themes/')) e.push(`theme "${c.theme}" is not a theme in the kit`);
  if (c.background !== undefined && (!ids.has(c.background) || !String(c.background).startsWith('backgrounds/'))) {
    e.push(`background "${c.background}" is not a background in the kit`);
  }
  const parts = Array.isArray(c.parts) ? c.parts : [];
  if (parts.length < 8 || parts.length > 14) e.push(`${parts.length} parts; give 8 to 14`);
  const seen = new Set();
  for (const p of parts) {
    if (!p || !ids.has(p.id)) {
      e.push(`part "${p && p.id}" is not a component`);
      continue;
    }
    if (seen.has(p.id)) e.push(`part ${p.id} is listed twice`);
    seen.add(p.id);
    if (!SLOTS.includes(p.slot)) e.push(`part ${p.id}: slot must be one of ${SLOTS.join(', ')}`);
    if (typeof p.why !== 'string' || p.why.length < 10) e.push(`part ${p.id}: say why in a few words`);
    if (/^(templates|themes)\//.test(p.id)) e.push(`part ${p.id}: templates and themes go in their own fields`);
  }
  if (new Set([...seen].map((i) => i.split('/')[0])).size < 4) e.push('parts must come from at least 4 categories');
  if (e.length) errors.push(...e.map((m) => `${name}: ${m}`));
  else good.push(c);
}
for (const m of errors) console.log(`ERROR ${m}`);
if (!checkOnly) {
  good.sort((a, b) => a.slug.localeCompare(b.slug));
  fs.writeFileSync(path.join(root, 'catalog', 'collections.json'), `${JSON.stringify({ collections: good }, null, 2)}\n`);
  const lines = [
    '# Starter collections',
    '',
    'Sets of parts that go together: a whole-page template to start from, a theme, and 8 to 14 parts chosen for one kind of site. Each one is a file in `catalog/collections/`; `catalog/collections.json` holds them all.',
    '',
  ];
  for (const c of good) {
    lines.push(
      `## ${c.name}`,
      '',
      `${c.pitch} For: ${c.for}`,
      '',
      `- Look: ${c.era}, ${c.mood.join(' and ')}, ${c.palette}`,
      `- Start from: \`${c.template}\` with \`${c.theme}\`${c.background ? ` over \`${c.background}\`` : ''}`,
      ...c.parts.map((p) => `- ${p.slot}: \`${p.id}\`: ${p.why}`),
      '',
    );
  }
  fs.writeFileSync(path.join(root, 'catalog', 'COLLECTIONS.md'), lines.join('\n'));
}
console.log(`collections: ${good.length} ok of ${files.length} file(s), ${errors.length} errors`);
process.exit(errors.length && checkOnly ? 1 : 0);
