// validate.mjs - checks components against SPEC.md.
//
// Usage (from /home/user/indie-kit):
//   node tools/validate.mjs --all
//   node tools/validate.mjs <category>/<slug> [<category>/<slug> ...]
// Options:
//   --json <file>   also write machine-readable results: [{id, errors:[], warnings:[]}]
//   --quiet         print only components that have errors (and the summary)
// Prints "<id>: ERROR|WARN <message>" per problem, then
// "checked N, ok M, errors E, warnings W". Exits 1 when any component has an error.

import fs from 'node:fs';
import path from 'node:path';
import {
  COMPONENTS, ALLOWED_FILES, AESTHETICS, loadTaxonomy, listComponentIds, normaliseId, readText, isDir,
} from './lib.mjs';

const REQUIRED_META = ['id', 'name', 'category', 'pattern', 'summary', 'tags', 'aesthetics', 'provenance',
  'sources', 'tokens', 'slots', 'js', 'motion', 'a11y'];
const README_HEADINGS = ['## What it is', '## Seen on', '## Anatomy', '## Customise', '## Behaviour',
  '## Accessibility', '## Remix ideas'];
const ALLOWED_HTTP = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xlink', 'http://www.w3.org/1999/xhtml'];
const GROUP_AT_RULES = new Set(['media', 'supports', 'container', 'layer', 'scope', 'document']);

// ---------- a small CSS reader ----------

// Removes /* comments */ but leaves strings alone.
function stripComments(css) {
  let out = '';
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") {
      const end = skipString(css, i);
      out += css.slice(i, end);
      i = end - 1;
    } else if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end < 0 ? css.length : end + 1;
      out += ' ';
    } else {
      out += c;
    }
  }
  return out;
}

// Index just past the string that starts at i.
function skipString(s, i) {
  const q = s[i];
  let j = i + 1;
  while (j < s.length && s[j] !== q) {
    if (s[j] === '\\') j++;
    else if (s[j] === '\n') break; // unterminated string ends at the line
    j++;
  }
  return j + 1;
}

// Splits a block of CSS into top-level items: {prelude, body} for blocks, {prelude, body:null} for statements.
function topLevelItems(css) {
  const items = [];
  let start = 0;
  let i = 0;
  while (i < css.length) {
    const c = css[i];
    if (c === '"' || c === "'") { i = skipString(css, i); continue; }
    if (c === ';') {
      const prelude = css.slice(start, i).trim();
      if (prelude) items.push({ prelude, body: null });
      start = ++i;
      continue;
    }
    if (c === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < css.length && depth > 0) {
        const d = css[j];
        if (d === '"' || d === "'") { j = skipString(css, j); continue; }
        if (d === '{') depth++;
        else if (d === '}') depth--;
        j++;
      }
      items.push({ prelude: css.slice(start, i).trim(), body: css.slice(i + 1, depth === 0 ? j - 1 : j), unclosed: depth !== 0 });
      start = i = j;
      continue;
    }
    if (c === '}') { items.push({ prelude: '}', body: null, stray: true }); start = ++i; continue; }
    i++;
  }
  const rest = css.slice(start).trim();
  if (rest) items.push({ prelude: rest, body: null });
  return items;
}

// Splits on commas that are not inside (), [] or strings.
function splitSelectors(sel) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === '"' || c === "'") { i = skipString(sel, i) - 1; continue; }
    if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (c === ',' && depth === 0) { parts.push(sel.slice(start, i).trim()); start = i + 1; }
  }
  parts.push(sel.slice(start).trim());
  return parts.filter(Boolean);
}

// Property names declared directly in a rule body (nested rules skipped).
function declaredProperties(body) {
  const props = [];
  for (const item of topLevelItems(body)) {
    if (item.body !== null) continue;
    const m = /^([-\w]+)\s*:/.exec(item.prelude);
    if (m) props.push(m[1]);
  }
  return props;
}

function checkCss(css, slug, err, warn) {
  const clean = stripComments(css);
  const keyframes = [];
  const walk = (text, depth) => {
    for (const item of topLevelItems(text)) {
      if (item.stray) { err('style.css has an unmatched "}"'); continue; }
      if (item.unclosed) err(`style.css has an unclosed block after "${item.prelude.slice(0, 40)}"`);
      const p = item.prelude;
      if (p.startsWith('@')) {
        const name = (/^@([-\w]+)/.exec(p) || [, ''])[1].toLowerCase();
        if (name === 'import') err('style.css uses @import');
        if (/keyframes$/.test(name)) {
          keyframes.push(p.replace(/^@[-\w]+\s*/, '').trim().replace(/^["']|["']$/g, ''));
          continue;
        }
        if (item.body !== null && GROUP_AT_RULES.has(name) && depth < 4) walk(item.body, depth + 1);
        continue; // @font-face, @property, @page etc: bodies skipped
      }
      if (item.body === null) {
        if (p) err(`style.css has a stray declaration outside any rule: "${p.slice(0, 50)}"`);
        continue;
      }
      for (const sel of splitSelectors(p)) {
        if (sel === ':root') {
          const bad = declaredProperties(item.body).filter((name) => !name.startsWith('--ik-'));
          if (bad.length) err(`":root" may set only --ik-* properties, but sets ${bad.join(', ')}`);
          continue;
        }
        if (!sel.startsWith('.ik-')) { err(`selector does not start with .ik-: "${sel.slice(0, 60)}"`); continue; }
        const head = /^\.ik-[-\w]*/.exec(sel)[0];
        const ok = head === '.ik-demo' || head.startsWith('.ik-demo__') || head === `.ik-${slug}`
          || head.startsWith(`.ik-${slug}__`) || head.startsWith(`.ik-${slug}--`);
        if (!ok) warn(`selector "${sel.slice(0, 60)}" starts with .ik- but is neither the demo nor .ik-${slug}`);
      }
    }
  };
  walk(clean, 0);

  if (!new RegExp(`\\.ik-${slug}(?![\\w-])`).test(clean)) err(`style.css does not contain .ik-${slug}`);
  for (const k of keyframes) {
    if (!k.startsWith('ik-')) err(`@keyframes "${k}" does not start with ik-`);
    else if (!k.startsWith(`ik-${slug}-`)) warn(`@keyframes "${k}" should start with ik-${slug}-`);
  }
  const tokens = new Set([...clean.matchAll(/(--ik-[-\w]+)\s*:/g)].map((m) => m[1]));
  if (tokens.size === 0) err('style.css declares no --ik- custom property');
  else if (tokens.size < 4) warn(`only ${tokens.size} --ik- tokens (aim for 6 to 14)`);
  return { clean, tokens };
}

// ---------- the checks for one component ----------

function validate(id, taxonomy) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const [category, slug] = id.split('/');
  const dir = path.join(COMPONENTS, category, slug || '');

  if (!slug || !isDir(dir)) { err(`no such component folder components/${id}`); return { id, errors, warnings }; }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err(`slug "${slug}" must be lowercase letters, digits and hyphens`);

  // Files present
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let size = 0;
  for (const e of entries) {
    if (!ALLOWED_FILES.includes(e.name) || !e.isFile()) err(`unexpected ${e.isDirectory() ? 'folder' : 'file'} "${e.name}"`);
    if (e.isFile() && e.name !== 'preview.jpg') size += fs.statSync(path.join(dir, e.name)).size;
  }
  if (size > 150 * 1024) warn(`folder is ${Math.round(size / 1024)} KB without preview.jpg (over 150 KB)`);

  const html = readText(path.join(dir, 'index.html'));
  const css = readText(path.join(dir, 'style.css'));
  const js = readText(path.join(dir, 'script.js'));
  const readme = readText(path.join(dir, 'README.md'));
  const metaText = readText(path.join(dir, 'meta.json'));
  if (html === null) err('missing index.html');
  if (css === null) err('missing style.css');
  if (readme === null) err('missing README.md');
  if (metaText === null) err('missing meta.json');

  // meta.json
  let meta = null;
  if (metaText !== null) {
    try { meta = JSON.parse(metaText); } catch (e) { err(`meta.json is not valid JSON: ${e.message}`); }
    if (meta !== null && (typeof meta !== 'object' || Array.isArray(meta))) { err('meta.json is not an object'); meta = null; }
  }
  if (meta) {
    const missing = REQUIRED_META.filter((k) => !(k in meta));
    if (missing.length) err(`meta.json lacks ${missing.join(', ')}`);
    if ('id' in meta && meta.id !== id) err(`meta.id "${meta.id}" should be "${id}"`);
    if ('category' in meta) {
      if (!taxonomy.categories.has(meta.category)) err(`meta.category "${meta.category}" is not a taxonomy category`);
      else if (meta.category !== category) err(`meta.category "${meta.category}" does not match the folder "${category}"`);
    }
    if ('provenance' in meta && !['observed', 'common-pattern'].includes(meta.provenance)) err(`meta.provenance "${meta.provenance}" must be "observed" or "common-pattern"`);
    if ('motion' in meta && !['none', 'css', 'js'].includes(meta.motion)) err(`meta.motion "${meta.motion}" must be none, css or js`);
    if ('tags' in meta) {
      if (!Array.isArray(meta.tags) || meta.tags.length < 3) err('meta.tags needs at least 3 entries');
    }
    if ('summary' in meta) {
      if (typeof meta.summary !== 'string' || !meta.summary.trim()) err('meta.summary is empty');
      else if (meta.summary.length > 200) err(`meta.summary is ${meta.summary.length} characters (over 200)`);
    }
    if ('sources' in meta) {
      if (!Array.isArray(meta.sources)) err('meta.sources must be an array');
      else meta.sources.forEach((s, i) => {
        if (!s || typeof s.url !== 'string' || !/^https:\/\/\S+$/.test(s.url)) err(`meta.sources[${i}] has no https url`);
      });
    }
    if ('tokens' in meta && (typeof meta.tokens !== 'object' || meta.tokens === null || Array.isArray(meta.tokens))) err('meta.tokens must be an object of token: description');
    if (Array.isArray(meta.aesthetics)) {
      const odd = meta.aesthetics.filter((a) => !AESTHETICS.includes(a));
      if (odd.length) warn(`meta.aesthetics not in SPEC's list: ${odd.join(', ')}`);
    }
    if (typeof meta.pattern === 'string' && meta.provenance !== 'observed' && !taxonomy.patterns.has(meta.pattern)) {
      warn(`meta.pattern "${meta.pattern}" is not in taxonomy.tsv`);
    }
  }

  // script.js presence
  const htmlRefsScript = html !== null && /<script\b[^>]*\bsrc\s*=\s*["']?(\.\/)?script\.js\b/i.test(html);
  if (js === null && meta && meta.js === true) err('meta.js is true but script.js is missing');
  if (js === null && htmlRefsScript) err('index.html loads script.js but it is missing');
  if (js !== null && meta && meta.js === false) warn('script.js exists but meta.js is false');
  if (js !== null && html !== null && !htmlRefsScript) warn('script.js exists but index.html does not load it');

  // index.html
  if (html !== null) {
    if (!/^\uFEFF?\s*<!doctype html\s*>/i.test(html)) err('index.html lacks <!doctype html> at the top');
    if (!/<html\b[^>]*\blang\s*=\s*["']?[a-z]/i.test(html)) err('index.html lacks a lang attribute on <html>');
    if (!/<meta\b[^>]*\bname\s*=\s*["']?viewport/i.test(html)) err('index.html lacks a viewport meta');
    if (!/<title>[^<]*\S[^<]*<\/title>/i.test(html)) err('index.html lacks a <title>');
    const links = html.match(/<link\b[^>]*>/gi) || [];
    if (!links.some((l) => /\brel\s*=\s*["']?stylesheet/i.test(l) && /\bhref\s*=\s*["']?(\.\/)?style\.css["'\s>]/i.test(l))) err('index.html lacks <link rel="stylesheet" href="style.css">');
    if (!/<body\b[^>]*\bclass\s*=\s*["'][^"']*(?<![\w-])ik-demo(?![\w-])/i.test(html)) err('index.html lacks class "ik-demo" on <body>');
    if (!/class\s*=\s*["'][^"']*(?<![\w-])ik-demo__stage(?![\w-])/i.test(html)) err('index.html lacks an element with class "ik-demo__stage"');
    const a = html.indexOf('<!-- ik:start -->');
    const b = html.indexOf('<!-- ik:end -->');
    if (a < 0 || b < 0) err('index.html lacks the <!-- ik:start --> and <!-- ik:end --> markers');
    else if (b < a) err('index.html has <!-- ik:end --> before <!-- ik:start -->');
    else {
      if (html.indexOf('<!-- ik:start -->', a + 1) >= 0 || html.indexOf('<!-- ik:end -->', b + 1) >= 0) warn('index.html has more than one pair of markers');
      const snippet = html.slice(a, b);
      const rootRe = new RegExp(`class\\s*=\\s*["'][^"']*(?<![\\w-])ik-${slug}(?![\\w-])`, 'i');
      if (!rootRe.test(snippet)) err(`no element with class "ik-${slug}" between the markers`);
    }
  }

  // "http" anywhere except the XML namespaces
  for (const [name, text] of [['index.html', html], ['style.css', css], ['script.js', js]]) {
    if (text === null) continue;
    let t = text;
    for (const ok of ALLOWED_HTTP) t = t.split(ok).join('');
    const i = t.indexOf('http');
    if (i >= 0) err(`${name} contains "http" (${JSON.stringify(t.slice(Math.max(0, i - 10), i + 30).replace(/\s+/g, ' '))})`);
  }

  // style.css
  let cleanCss = '';
  if (css !== null) {
    const r = checkCss(css, slug, err, warn);
    cleanCss = r.clean;
    if (meta && meta.tokens && typeof meta.tokens === 'object') {
      const absent = Object.keys(meta.tokens).filter((k) => !css.includes(k));
      if (absent.length) warn(`meta.tokens not found in style.css: ${absent.join(', ')}`);
    }
  }

  // Motion needs a reduced-motion answer in CSS or JS
  const cssMoves = /(^|[;{\s])(animation|transition)(-[a-z-]+)?\s*:/i.test(cleanCss);
  const jsMoves = js !== null && /\b(requestAnimationFrame|setInterval)\s*\(/.test(js);
  if ((cssMoves || jsMoves) && !`${css || ''}\n${js || ''}`.includes('prefers-reduced-motion')) {
    err(`uses ${cssMoves ? 'CSS animation/transition' : 'requestAnimationFrame/setInterval'} but neither file mentions prefers-reduced-motion`);
  }

  // script.js
  if (js !== null) {
    const banned = [['alert', /(?<![\w$])alert\s*\(/], ['confirm', /(?<![\w$])confirm\s*\(/], ['prompt', /(?<![\w$])prompt\s*\(/],
      ['document.write', /document\.write/], ['eval', /(?<![\w$])eval\s*\(/], ['new Function', /new\s+Function\b/]];
    for (const [name, re] of banned) if (re.test(js)) err(`script.js uses ${name}`);
    const body = js.replace(/^\uFEFF/, '').replace(/^(\s+|\/\/[^\n]*\n?|\/\*[\s\S]*?\*\/)*/, '');
    if (!/^(;\s*)?(\(\s*(async\s*)?(\(\s*\)|function\b)|!\s*function\b)/.test(body)) err('script.js does not start with an IIFE such as "(() => {" or "(function"');
  }

  // README.md
  if (readme !== null) {
    const lines = readme.split(/\r?\n/).map((l) => l.trim());
    const missing = README_HEADINGS.filter((h) => !lines.includes(h));
    if (missing.length) err(`README.md lacks ${missing.map((h) => `"${h}"`).join(', ')}`);
    if (!/^# \S/.test(readme.replace(/^\uFEFF/, ''))) warn('README.md does not start with "# <Name>"');
  }

  return { id, errors, warnings };
}

// ---------- command line ----------

const args = process.argv.slice(2);
let jsonOut = null;
let quiet = false;
let all = false;
const ids = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--all') all = true;
  else if (a === '--quiet') quiet = true;
  else if (a === '--json') jsonOut = args[++i];
  else if (a === '--help' || a === '-h') { console.log('usage: node tools/validate.mjs --all | <category>/<slug> ... [--json file] [--quiet]'); process.exit(0); }
  else ids.push(normaliseId(a));
}
if (!all && ids.length === 0) {
  console.error('usage: node tools/validate.mjs --all | <category>/<slug> ... [--json file] [--quiet]');
  process.exit(2);
}

const taxonomy = loadTaxonomy();
const targets = all ? listComponentIds() : ids;
const results = targets.map((id) => validate(id, taxonomy));
let ok = 0;
let errorCount = 0;
let warnCount = 0;
for (const r of results) {
  errorCount += r.errors.length;
  warnCount += r.warnings.length;
  if (r.errors.length === 0) ok++;
  if (quiet && r.errors.length === 0) continue;
  for (const m of r.errors) console.log(`${r.id}: ERROR ${m}`);
  if (!quiet) for (const m of r.warnings) console.log(`${r.id}: WARN ${m}`);
}
console.log(`checked ${results.length}, ok ${ok}, errors ${errorCount}, warnings ${warnCount}`);
if (jsonOut) {
  const p = path.resolve(process.cwd(), jsonOut);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(results, null, 2) + '\n');
}
process.exit(errorCount > 0 ? 1 : 0);
