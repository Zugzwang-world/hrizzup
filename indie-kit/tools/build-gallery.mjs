// build-gallery.mjs - builds the two browsable galleries from index.json.
//
// Usage (from /home/user/indie-kit, after node tools/build-index.mjs):
//   node tools/build-gallery.mjs
//
// Writes:
//   gallery/index.html + gallery/data.js   for browsing the checked-out folder (open as a file: URL).
//                                          data.js sets window.IK_DATA = <index.json>. Cards use
//                                          ../components/<id>/preview.jpg; the detail view loads the live demo.
//   dist/indie-kit-gallery.html            one self-contained file to share: every component's index.html
//                                          with style.css and script.js inlined, its meta and README,
//                                          embedded as one JSON blob. Live thumbnails in sandboxed iframes.
// The page's own CSS and script live in tools/gallery-src/ and are inlined into both pages.

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, COMPONENTS, readText, readJSON } from './lib.mjs';

const SRC = path.join(ROOT, 'tools', 'gallery-src');
const appCss = fs.readFileSync(path.join(SRC, 'app.css'), 'utf8');
const appJs = fs.readFileSync(path.join(SRC, 'app.js'), 'utf8');

const idx = readJSON(path.join(ROOT, 'index.json'));
if (!idx.ok) {
  console.error(`index.json: ${idx.error}. Run "node tools/build-index.mjs" first.`);
  process.exit(1);
}
const index = idx.value;

// Keeps inline <style>/<script> text from closing its element early (undone when copying).
const safeStyle = (s) => s.replace(/<\/(style)/gi, '<\\/$1');
const safeScript = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

// Embedded demos may not reach the network: this policy is put in each demo's <head>.
const DEMO_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; '
  + 'style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:">';

// Builds the demo document with CSS and JS inlined, and records where the CSS, JS and snippet sit in it.
function inlineDemo(html, css, js) {
  const edits = [];
  const head = /<head[^>]*>/i.exec(html);
  if (head) edits.push({ start: head.index + head[0].length, end: head.index + head[0].length, text: `\n${DEMO_CSP}` });
  const link = /<link\b[^>]*\bhref\s*=\s*["']?(\.\/)?style\.css["']?[^>]*>/i.exec(html);
  if (link && css !== null) edits.push({ start: link.index, end: link.index + link[0].length, pre: '<style>\n', text: safeStyle(css), post: '\n</style>', tag: 'css' });
  const script = /<script\b[^>]*\bsrc\s*=\s*["']?(\.\/)?script\.js["']?[^>]*>\s*<\/script>/i.exec(html);
  if (script) {
    edits.push(js !== null
      ? { start: script.index, end: script.index + script[0].length, pre: '<script>\n', text: safeScript(js), post: '\n</script>', tag: 'js' }
      : { start: script.index, end: script.index + script[0].length, text: '' });
  }
  edits.sort((a, b) => a.start - b.start);
  let doc = '';
  let pos = 0;
  const ranges = {};
  for (const e of edits) {
    if (e.start < pos) continue; // overlapping match: ignore
    doc += html.slice(pos, e.start) + (e.pre || '');
    if (e.tag) ranges[e.tag] = [doc.length, doc.length + e.text.length];
    doc += e.text + (e.post || '');
    pos = e.end;
  }
  doc += html.slice(pos);
  const a = doc.indexOf('<!-- ik:start -->');
  const b = doc.indexOf('<!-- ik:end -->');
  if (a >= 0 && b > a) ranges.snip = [a + '<!-- ik:start -->'.length, b];
  return { doc, ranges };
}

// Default values of --ik-* tokens, read from the first declaration of each in style.css.
function tokenValues(css) {
  const out = {};
  if (!css) return out;
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of clean.matchAll(/(--ik-[-\w]+)\s*:\s*([^;{}]+)/g)) {
    if (!(m[1] in out)) out[m[1]] = m[2].trim().replace(/\s+/g, ' ').slice(0, 120);
  }
  return out;
}

function page({ mode, title, head = '', body = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}<title>${title}</title>
<style>
${appCss}</style>
</head>
<body data-mode="${mode}">
<header class="top">
  <h1><span>indie-kit</span>: a reference library of indie-web components</h1>
  <p class="counts" id="counts">Loading…</p>
  <div class="search" role="search">
    <label for="q">Search</label>
    <input id="q" type="search" placeholder="name, summary, tags or aesthetics (try: guestbook, y2k, pixel)" autocomplete="off">
  </div>
  <ul class="cats" id="cats" aria-label="Categories"></ul>
  <p class="status" id="status" role="status" aria-live="polite"></p>
</header>
<main>
  <ul class="grid" id="grid" aria-label="Components"></ul>
  <p class="empty" id="empty" hidden>Nothing matches. Try fewer words or another category.</p>
</main>
<dialog class="detail" id="detail" aria-labelledby="d-title">
  <div class="detail__bar">
    <h2 id="d-title">Component</h2>
    <button class="btn" type="button" id="d-close">Close</button>
  </div>
  <div class="detail__inner">
    <p class="detail__summary" id="d-summary"></p>
    <p class="detail__meta" id="d-meta"></p>
    <div class="row" id="d-copy"></div>
    <div class="row" id="d-tabs" role="tablist" aria-label="Views"></div>
    <div class="tabpanel" id="d-panel" role="tabpanel"></div>
  </div>
</dialog>
${body}<script>
${appJs}</script>
</body>
</html>
`;
}

// ---------- a) gallery/ for the checked-out folder ----------
const galleryDir = path.join(ROOT, 'gallery');
fs.mkdirSync(galleryDir, { recursive: true });
fs.writeFileSync(path.join(galleryDir, 'data.js'),
  `// Generated by tools/build-gallery.mjs from index.json. Do not edit.\nwindow.IK_DATA = ${JSON.stringify(index)};\n`);
fs.writeFileSync(path.join(galleryDir, 'index.html'),
  page({ mode: 'disk', title: 'indie-kit gallery', head: '', body: '<script src="data.js"></script>\n' }));

// ---------- b) dist/indie-kit-gallery.html, one self-contained file ----------
const META_KEYS = ['id', 'name', 'category', 'pattern', 'summary', 'tags', 'aesthetics', 'provenance', 'sources',
  'tokens', 'slots', 'js', 'motion', 'a11y', 'seen_on'];
const embedded = [];
const skipped = [];
for (const c of index.components) {
  const dir = path.join(COMPONENTS, c.id);
  const html = readText(path.join(dir, 'index.html'));
  if (html === null) { skipped.push(`${c.id}: no index.html`); continue; }
  const css = readText(path.join(dir, 'style.css'));
  const js = readText(path.join(dir, 'script.js'));
  const { doc, ranges } = inlineDemo(html, css, js);
  const entry = {};
  for (const k of META_KEYS) if (k in c) entry[k] = c[k];
  entry.token_values = tokenValues(css);
  entry.readme = readText(path.join(dir, 'README.md')) || '';
  entry.doc = doc;
  entry.css = ranges.css || null;
  entry.js = ranges.js || null;
  entry.snip = ranges.snip || null;
  embedded.push(entry);
}
const categories = {};
for (const e of embedded) categories[e.category] = (categories[e.category] || 0) + 1;
const blobData = { generated: index.generated, count: embedded.length, categories, components: embedded };
// Inside <script type="application/json">, "</" and "<!--" could end or confuse the element.
// Both only ever occur inside JSON strings, where "\/" and "\u003c" mean the same characters.
const blob = JSON.stringify(blobData).replace(/<\//g, '<\\/').replace(/<!--/g, '\\u003c!--');

const OUTER_CSP = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; '
  + 'style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; font-src data:; frame-src about: data: blob:">\n';
const distDir = path.join(ROOT, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const distHtml = page({
  mode: 'dist',
  title: 'indie-kit gallery (single file)',
  head: OUTER_CSP,
  body: `<script type="application/json" id="ik-blob">${blob}</script>\n`,
});
fs.writeFileSync(path.join(distDir, 'indie-kit-gallery.html'), distHtml);

console.log(`gallery/index.html + data.js: ${index.components.length} components`);
console.log(`dist/indie-kit-gallery.html: ${embedded.length} components, ${(Buffer.byteLength(distHtml) / 1024 / 1024).toFixed(2)} MB`);
for (const s of skipped) console.log(`not embedded: ${s}`);
