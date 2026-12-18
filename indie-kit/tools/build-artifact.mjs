// build-artifact.mjs - builds the online gallery: a small static site in dist/artifact/.
//
// Usage (from /home/user/indie-kit, after node tools/build-index.mjs):
//   node tools/build-artifact.mjs            builds everything, sprite sheets included
//   node tools/build-artifact.mjs --no-thumbs   keeps the existing sheets (quick rebuild of page and data)
//   --index <path>   reads that index file instead of index.json
//   --out <dir>      writes to that folder instead of dist/artifact/ (it is deleted and rebuilt, like dist/artifact/)
// When index.json has facets (FACETS.md), each record also carries `f`, the facets under short keys, and
// data/index.json becomes { "taxonomy": {...}, "components": [...] }; without them it is the plain array below.
//
// Writes dist/artifact/ (deleted and rebuilt each run; nothing else is touched):
//   index.html, app.css, app.js   the page; its CSS and script come from tools/artifact-src/
//   data/index.json               one JSON array, one component record per line: id, name, category,
//                                 pattern, summary, tags, aesthetics, provenance, sources (site, url),
//                                 js, motion, sheet + pos (its thumbnail) and code (its code file)
//   data/code-<n>.json            the source text (html, css, js) of the components, one record per line,
//                                 chunked so no file is over about 3.5 MB; fetched only when needed
//   thumbs/sheet-<n>.jpg          sprite sheets of preview.jpg, 48 per sheet (6 x 8 at 300x200), JPEG q60,
//                                 made by tools/artifact-thumbs.cjs with Playwright's Chromium
// It reads index.json and components/ only, and prints the file count and sizes at the end.
// Hosting limits it checks: at most 250 files, each under 30 MB, under 60 MB in all.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { ROOT, COMPONENTS, readText, readJSON } from './lib.mjs';

// --index <path> reads another index file, --out <dir> writes to another folder (defaults: index.json, dist/artifact).
const argPath = (name) => {
  const i = process.argv.indexOf(name);
  const v = i > 1 ? process.argv[i + 1] : null;
  return v && !v.startsWith('--') ? path.resolve(v) : null;
};
const OUT = argPath('--out') || path.join(ROOT, 'dist', 'artifact');
const INDEX = argPath('--index') || path.join(ROOT, 'index.json');
const SRC = path.join(ROOT, 'tools', 'artifact-src');
const PER_SHEET = 48;
const CHUNK_BYTES = 3.5 * 1024 * 1024;
const noThumbs = process.argv.includes('--no-thumbs');
// The output folder is deleted first, so it may never be the project folder or a folder that holds it.
if (!path.relative(OUT, ROOT).startsWith('..')) {
  console.error(`--out ${OUT} holds the project itself; choose another folder.`);
  process.exit(1);
}
const OUT_LABEL = OUT.startsWith(ROOT + path.sep) ? path.relative(ROOT, OUT) : OUT;

const idx = readJSON(INDEX);
if (!idx.ok) {
  console.error(`index.json: ${idx.error}. Run "node tools/build-index.mjs" first.`);
  process.exit(1);
}
const components = idx.value.components.filter((c) => c && typeof c.id === 'string');

// Keep existing sheets when asked to skip them; everything else is rebuilt from scratch.
const keepSheets = new Map();
if (noThumbs) {
  const tdir = path.join(OUT, 'thumbs');
  if (fs.existsSync(tdir)) for (const f of fs.readdirSync(tdir)) keepSheets.set(f, fs.readFileSync(path.join(tdir, f)));
}
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'thumbs'), { recursive: true });

const str = (v) => (typeof v === 'string' ? v : '');
const strList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

// Facets (FACETS.md) travel as `f`, under short keys and only the fields that are set: s sub-category, r role,
// e era, m moods, p palette, z size, i interactivity, o motion, a sound (1 when true), u "use when", w pairs with.
// A component without a `facets` object gets no `f` at all.
const facetRecord = (f) => {
  if (!f || typeof f !== 'object' || Array.isArray(f)) return null;
  const o = {};
  const put = (k, v) => { if (v.length) o[k] = v; };
  put('s', str(f.subcategory));
  put('r', str(f.role));
  put('e', str(f.era));
  put('m', strList(f.mood));
  put('p', str(f.palette));
  put('z', str(f.size));
  put('i', str(f.interactivity));
  put('o', str(f.motion));
  if (f.sound === true) o.a = 1;
  put('u', str(f.use_when));
  put('w', strList(f.pairs_with));
  return Object.keys(o).length ? o : null;
};
// The taxonomy ({ category: { slug: description } }) is passed through as it is, strings only.
const cleanTaxonomy = (t) => {
  if (!t || typeof t !== 'object' || Array.isArray(t)) return null;
  const out = {};
  for (const [cat, subs] of Object.entries(t)) {
    if (!subs || typeof subs !== 'object' || Array.isArray(subs)) continue;
    const kept = {};
    for (const [slug, desc] of Object.entries(subs)) kept[slug] = str(desc);
    if (Object.keys(kept).length) out[cat] = kept;
  }
  return Object.keys(out).length ? out : null;
};

// ---------- records and code chunks ----------
const records = [];
const chunks = [[]];
let chunkSize = 0;
const sheetJobs = [];
components.forEach((c, i) => {
  const dir = path.join(COMPONENTS, c.id);
  const code = {
    id: c.id,
    html: readText(path.join(dir, 'index.html')) || '',
    css: readText(path.join(dir, 'style.css')) || '',
    js: readText(path.join(dir, 'script.js')) || '',
  };
  const line = JSON.stringify(code);
  const bytes = Buffer.byteLength(line);
  if (chunkSize > 0 && chunkSize + bytes > CHUNK_BYTES) { chunks.push([]); chunkSize = 0; }
  chunks[chunks.length - 1].push(line);
  chunkSize += bytes + 2;

  const sheet = Math.floor(i / PER_SHEET);
  const pos = i % PER_SHEET;
  if (!sheetJobs[sheet]) sheetJobs[sheet] = { out: path.join(OUT, 'thumbs', `sheet-${sheet}.jpg`), images: [] };
  const preview = path.join(dir, 'preview.jpg');
  sheetJobs[sheet].images.push(fs.existsSync(preview) ? preview : null);

  const sources = (Array.isArray(c.sources) ? c.sources : [])
    .filter((s) => s && typeof s.url === 'string' && /^https:\/\//.test(s.url))
    .map((s) => ({ site: str(s.site) || new URL(s.url).hostname, url: s.url }));
  const rec = {
    id: c.id,
    name: str(c.name) || c.id.split('/')[1],
    category: str(c.category) || c.id.split('/')[0],
    pattern: str(c.pattern),
    summary: str(c.summary),
    tags: strList(c.tags),
    aesthetics: strList(c.aesthetics),
    provenance: c.provenance === 'observed' ? 'observed' : 'common-pattern',
    sources,
    js: Boolean(code.js) || c.js === true,
    motion: str(c.motion) || 'none',
    sheet,
    pos,
    thumb: fs.existsSync(preview),
    code: chunks.length - 1,
  };
  const f = facetRecord(c.facets);
  if (f) rec.f = f;
  records.push(rec);
});

const arrayPerLine = (lines) => `[\n${lines.join(',\n')}\n]\n`;
// Without a taxonomy the file is the plain array it always was; with one it is { taxonomy, components }.
const taxonomy = cleanTaxonomy(idx.value.taxonomy);
const recordLines = arrayPerLine(records.map((r) => JSON.stringify(r)));
fs.writeFileSync(path.join(OUT, 'data', 'index.json'), taxonomy
  ? `{"taxonomy":${JSON.stringify(taxonomy)},\n"components":${recordLines.trimEnd()}}\n`
  : recordLines);
chunks.forEach((lines, n) => fs.writeFileSync(path.join(OUT, 'data', `code-${n}.json`), arrayPerLine(lines)));

// ---------- sprite sheets ----------
if (noThumbs) {
  for (const [f, buf] of keepSheets) fs.writeFileSync(path.join(OUT, 'thumbs', f), buf);
  const missing = sheetJobs.filter((j) => !fs.existsSync(j.out));
  if (missing.length) console.log(`warning: ${missing.length} sheet(s) missing; run without --no-thumbs`);
} else {
  const jobFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ik-thumbs-')), 'jobs.json');
  fs.writeFileSync(jobFile, JSON.stringify(sheetJobs));
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'artifact-thumbs.cjs'), jobFile], { stdio: 'inherit' });
  fs.rmSync(path.dirname(jobFile), { recursive: true, force: true });
  if (r.status !== 0) { console.error('sprite sheets failed'); process.exit(1); }
}

// ---------- the page ----------
const sites = new Set(records.flatMap((r) => r.sources.map((s) => s.site)));
const cats = new Set(records.map((r) => r.category));
const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('{{COUNTS}}', `${records.length.toLocaleString('en')} components, ${cats.size} categories, ${sites.size} source sites`);
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.copyFileSync(path.join(SRC, 'app.css'), path.join(OUT, 'app.css'));
fs.copyFileSync(path.join(SRC, 'app.js'), path.join(OUT, 'app.js'));

// ---------- report and limits ----------
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d).sort()) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p); else files.push({ rel: path.relative(OUT, p), size: fs.statSync(p).size });
  }
})(OUT);
const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;
const total = files.reduce((a, f) => a + f.size, 0);
for (const f of files) console.log(`  ${f.rel.padEnd(24)} ${mb(f.size).padStart(10)}`);
console.log(`${OUT_LABEL}/: ${records.length} components (${records.filter((r) => r.f).length} with facets), ${chunks.length} code files, ${sheetJobs.length} sheets`);
console.log(`${OUT_LABEL}/: ${files.length} files, ${mb(total)} in total, largest ${mb(Math.max(...files.map((f) => f.size)))}`);
const problems = [];
if (files.length > 250) problems.push(`too many files (${files.length} > 250)`);
for (const f of files) if (f.size >= 30 * 1024 * 1024) problems.push(`${f.rel} is ${mb(f.size)} (limit 30 MB)`);
if (total >= 60 * 1024 * 1024) problems.push(`total ${mb(total)} (limit 60 MB)`);
for (const p of problems) console.error(`LIMIT: ${p}`);
if (problems.length) process.exit(1);
