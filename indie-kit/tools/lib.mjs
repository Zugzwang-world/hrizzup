// Shared helpers for the indie-kit tools (not a tool itself).
// Imported by validate.mjs, build-index.mjs, enrich.mjs and build-gallery.mjs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const COMPONENTS = path.join(ROOT, 'components');
export const SITES = path.join(ROOT, 'catalog', 'sites');

export const ALLOWED_FILES = ['index.html', 'style.css', 'script.js', 'README.md', 'meta.json', 'preview.jpg'];

export const AESTHETICS = ['web1', '90s', 'y2k', '2000s', 'pixel', 'kawaii', 'gothic', 'vaporwave', 'cyber',
  'glossy', 'os-retro', 'terminal', 'cottagecore', 'zine', 'scene', 'dreamcore', 'minimal', 'maximalist',
  'handmade', 'arcade', 'stationery', 'space', 'nature', 'spooky'];

// taxonomy.tsv lines are "category|pattern-key|hint" (tabs are accepted too).
export function loadTaxonomy() {
  const text = fs.readFileSync(path.join(ROOT, 'taxonomy.tsv'), 'utf8');
  const categories = new Set();
  const patterns = new Map(); // key -> {category, hint}
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [category, key, hint = ''] = line.split(/[|\t]/).map((s) => s.trim());
    if (!category || !key) continue;
    categories.add(category);
    if (!patterns.has(key)) patterns.set(key, { category, hint });
  }
  return { categories, patterns };
}

export function isDir(p) {
  try { return fs.statSync(p).isDirectory(); } catch { return false; }
}

export function readText(p) {
  try { return fs.readFileSync(p, 'utf8'); } catch { return null; }
}

// Returns {ok:true, value} or {ok:false, error}.
export function readJSON(p) {
  const text = readText(p);
  if (text === null) return { ok: false, error: 'missing' };
  try { return { ok: true, value: JSON.parse(text) }; } catch (err) { return { ok: false, error: err.message }; }
}

// Every components/<category>/<slug> folder, as ids, sorted.
export function listComponentIds() {
  const ids = [];
  if (!isDir(COMPONENTS)) return ids;
  for (const cat of fs.readdirSync(COMPONENTS).sort()) {
    if (cat.startsWith('.') || !isDir(path.join(COMPONENTS, cat))) continue;
    for (const slug of fs.readdirSync(path.join(COMPONENTS, cat)).sort()) {
      if (slug.startsWith('.') || !isDir(path.join(COMPONENTS, cat, slug))) continue;
      ids.push(`${cat}/${slug}`);
    }
  }
  return ids;
}

// Accepts "cat/slug", "components/cat/slug" or a path to the folder.
export function normaliseId(arg) {
  let s = arg.replace(/\\/g, '/').replace(/\/+$/, '');
  const i = s.lastIndexOf('components/');
  if (i >= 0) s = s.slice(i + 'components/'.length);
  return s.split('/').slice(-2).join('/');
}

// Research: every catalog/sites/*.json. Broken files are reported, not thrown.
export function loadResearch() {
  const sites = [];
  const broken = [];
  let files = [];
  try { files = fs.readdirSync(SITES).filter((f) => f.endsWith('.json')).sort(); } catch { /* none yet */ }
  for (const f of files) {
    const r = readJSON(path.join(SITES, f));
    if (!r.ok || !r.value || typeof r.value !== 'object' || Array.isArray(r.value)) {
      broken.push({ file: `catalog/sites/${f}`, error: r.ok ? 'not an object' : r.error });
      continue;
    }
    const v = r.value;
    if (!v.site) v.site = f.replace(/\.json$/, '');
    if (!Array.isArray(v.elements)) v.elements = [];
    sites.push(v);
  }
  return { sites, broken };
}

// Flat list of observations: {site, url, pattern, category, where, desc, standout}.
export function observations(sites) {
  const out = [];
  for (const s of sites) {
    for (const e of s.elements) {
      if (!e || typeof e.pattern !== 'string' || !e.pattern.trim()) continue;
      out.push({
        site: String(s.site),
        url: typeof s.url === 'string' ? s.url : '',
        pattern: e.pattern.trim(),
        category: typeof e.category === 'string' ? e.category.trim() : '',
        where: typeof e.where === 'string' ? e.where : (typeof s.url === 'string' ? s.url : ''),
        desc: typeof e.desc === 'string' ? e.desc : '',
        standout: e.standout === true,
      });
    }
  }
  return out;
}

export function cut(text, n) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  return t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}

// Up to 6 observations of a pattern, standout first, one per site, https links only.
export function seenOnFor(pattern, obs) {
  if (!pattern) return [];
  const hits = obs.filter((o) => o.pattern === pattern && /^https:\/\//.test(o.where));
  hits.sort((a, b) => (b.standout - a.standout) || a.site.localeCompare(b.site));
  const seenSites = new Set();
  const out = [];
  for (const o of hits) {
    if (seenSites.has(o.site)) continue;
    seenSites.add(o.site);
    out.push({ site: o.site, url: o.where, note: cut(o.desc, 160) });
    if (out.length >= 6) break;
  }
  return out;
}

export function writeFileIfChanged(p, content) {
  const old = readText(p);
  if (old === content) return false;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  return true;
}
