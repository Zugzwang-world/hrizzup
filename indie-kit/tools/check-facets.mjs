#!/usr/bin/env node
// Checks facet files (catalog/facets/*.json) against the vocabulary in FACETS.md
// and against the component folders on disk.
//   node tools/check-facets.mjs                 every file, plus coverage of the whole library
//   node tools/check-facets.mjs <file> [...]    only these files (sub-category lists still come from all files)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'catalog', 'facets');
const rel = (f) => path.relative(root, f);

export const VOCAB = {
  role: ['page', 'section', 'header', 'sidebar', 'footer', 'inline', 'overlay', 'backdrop', 'utility'],
  era: ['pre-web', 'web-90s', 'y2k', 'blog-2000s', 'profile-2000s', 'microblog-2010s', 'os-nostalgia', 'modern-indie', 'timeless'],
  mood: ['cozy', 'cute', 'spooky', 'dreamy', 'nerdy', 'chaotic', 'elegant', 'nostalgic', 'playful', 'edgy', 'calm', 'loud', 'whimsical', 'melancholy'],
  palette: ['pastel', 'neon', 'dark', 'earthy', 'monochrome', 'rainbow', 'brights', 'muted', 'themeable'],
  size: ['tiny', 'small', 'medium', 'large', 'full-page'],
  interactivity: ['none', 'hover', 'click', 'input', 'drag', 'game'],
  motion: ['none', 'subtle', 'lively'],
};
const SINGLE = ['role', 'era', 'palette', 'size', 'interactivity', 'motion'];
const KEYS = ['subcategory', ...SINGLE, 'mood', 'sound', 'use_when', 'pairs_with'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function idsOnDisk() {
  const out = new Set();
  const base = path.join(root, 'components');
  for (const cat of fs.readdirSync(base)) {
    const cdir = path.join(base, cat);
    if (!fs.statSync(cdir).isDirectory()) continue;
    for (const slug of fs.readdirSync(cdir)) {
      if (fs.existsSync(path.join(cdir, slug, 'meta.json'))) out.add(`${cat}/${slug}`);
    }
  }
  return out;
}

export function checkFacets(argFiles = []) {
  const ids = idsOnDisk();
  const all = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(dir, f))
    : [];
  const targets = argFiles.length ? argFiles.map((a) => path.resolve(a)) : all;
  const errors = [];
  const warnings = [];
  const parsed = new Map();
  for (const f of new Set([...all, ...targets])) {
    try {
      parsed.set(f, JSON.parse(fs.readFileSync(f, 'utf8')));
    } catch (e) {
      if (targets.includes(f)) errors.push(`${rel(f)}: not valid JSON (${e.message})`);
    }
  }

  // Sub-category lists come from every file that has "category" and "subcategories".
  const subcats = {};
  for (const [, data] of parsed) {
    if (data && typeof data.category === 'string' && data.subcategories && typeof data.subcategories === 'object') {
      const m = (subcats[data.category] ||= new Map());
      for (const [slug, desc] of Object.entries(data.subcategories)) m.set(slug, desc);
    }
  }

  const covered = new Map(); // id -> file
  const records = {}; // id -> record (valid or not)
  let checked = 0;
  for (const [f, data] of parsed) {
    const isTarget = targets.includes(f);
    const items = data && data.items;
    if (!items || typeof items !== 'object' || Array.isArray(items)) {
      if (isTarget) errors.push(`${rel(f)}: no "items" object`);
      continue;
    }
    if (isTarget && data.category) {
      const list = Object.entries(data.subcategories || {});
      if (list.length < 4 || list.length > 14) errors.push(`${rel(f)}: ${list.length} sub-categories; give 5 to 12`);
      for (const [slug, desc] of list) {
        if (!SLUG.test(slug)) errors.push(`${rel(f)}: sub-category "${slug}" is not kebab-case`);
        if (typeof desc !== 'string' || desc.length < 10) errors.push(`${rel(f)}: sub-category "${slug}" needs a one-line description`);
      }
    }
    const used = {};
    for (const [id, r] of Object.entries(items)) {
      if (covered.has(id) && covered.get(id) !== f) {
        if (isTarget) errors.push(`${rel(f)} ${id}: also has a record in ${rel(covered.get(id))}`);
      }
      covered.set(id, f);
      records[id] = r;
      if (!isTarget) continue;
      checked += 1;
      const e = (m) => errors.push(`${rel(f)} ${id}: ${m}`);
      if (!ids.has(id)) { e('no such component folder'); continue; }
      if (!r || typeof r !== 'object') { e('record is not an object'); continue; }
      const cat = id.split('/')[0];
      if (data.category && data.category !== cat) e(`is not in category ${data.category}`);
      const sc = subcats[cat];
      if (!sc) e(`no sub-category list is defined yet for category ${cat} (catalog/facets/${cat}.json)`);
      else if (!sc.has(r.subcategory)) e(`subcategory "${r.subcategory}" is not in ${cat}'s list: ${[...sc.keys()].join(', ')}`);
      used[r.subcategory] = (used[r.subcategory] || 0) + 1;
      for (const k of SINGLE) {
        if (!VOCAB[k].includes(r[k])) e(`${k} "${r[k]}" is not one of: ${VOCAB[k].join(', ')}`);
      }
      if (!Array.isArray(r.mood) || r.mood.length < 1 || r.mood.length > 3 || r.mood.some((m) => !VOCAB.mood.includes(m))) {
        e(`mood must be a list of 1 to 3 of: ${VOCAB.mood.join(', ')}`);
      }
      if (typeof r.sound !== 'boolean') e('sound must be true or false');
      if (typeof r.use_when !== 'string' || r.use_when.length < 20 || r.use_when.length > 180) {
        e('use_when must be one sentence of 20 to 180 characters');
      }
      if (r.pairs_with !== undefined) {
        if (!Array.isArray(r.pairs_with) || r.pairs_with.length > 4) e('pairs_with must be a list of at most 4 ids');
        else {
          for (const p of r.pairs_with) {
            if (p === id) e('pairs_with names itself');
            else if (!ids.has(p)) e(`pairs_with "${p}" is not a component`);
          }
        }
      }
      const extra = Object.keys(r).filter((k) => !KEYS.includes(k));
      if (extra.length) e(`unknown keys: ${extra.join(', ')}`);
    }
    if (isTarget && data.category && data.subcategories) {
      const n = Object.keys(items).length;
      for (const slug of Object.keys(data.subcategories)) {
        if (!used[slug]) warnings.push(`${rel(f)}: sub-category "${slug}" has no members in this file`);
      }
      if (used.other && used.other > Math.max(3, n * 0.08)) warnings.push(`${rel(f)}: ${used.other} of ${n} are "other"; split them`);
    }
  }

  // Coverage: components with no record in any file.
  const wantCats = new Set();
  if (argFiles.length) {
    for (const f of targets) {
      const d = parsed.get(f);
      if (d && d.category) wantCats.add(d.category);
    }
  }
  const missing = [...ids].filter((i) => !covered.has(i) && (!argFiles.length || wantCats.has(i.split('/')[0]))).sort();
  if (missing.length) {
    warnings.push(`not covered yet: ${missing.length} component(s): ${missing.slice(0, 12).join(', ')}${missing.length > 12 ? ', ...' : ''}`);
  }
  return { errors, warnings, checked, files: targets.length, ids, covered, records, subcats, missing };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // --missing <category|all>: print the ids that have no record yet, one per line.
  const mi = process.argv.indexOf('--missing');
  if (mi > -1) {
    const cat = process.argv[mi + 1];
    const all = checkFacets([]);
    for (const i of all.missing) if (!cat || cat === 'all' || i.startsWith(`${cat}/`)) console.log(i);
    process.exit(0);
  }
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const r = checkFacets(args);
  for (const e of r.errors.slice(0, 80)) console.log(`ERROR ${e}`);
  if (r.errors.length > 80) console.log(`... and ${r.errors.length - 80} more errors`);
  for (const w of r.warnings.slice(0, 30)) console.log(`warn  ${w}`);
  console.log(`checked ${r.checked} records in ${r.files} file(s), ${r.covered.size} of ${r.ids.size} components covered: ${r.errors.length} errors, ${r.warnings.length} warnings`);
  process.exit(r.errors.length ? 1 : 0);
}
