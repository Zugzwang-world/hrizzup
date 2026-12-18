// shots.cjs - screenshots and browser checks for every component, in headless Chromium.
//
// Usage (from /home/user/indie-kit):
//   node tools/shots.cjs --all
//   node tools/shots.cjs <category>/<slug> [...]
// Options:
//   --concurrency 4   pages working at once (default 4)
//   --only-missing    skip components whose preview.jpg is newer than index.html, style.css and script.js
//   --no-preview      run the checks but do not write preview.jpg
//
// For each component: open index.html (file: URL) at 900x600, block and record every request that
// is not file:, data: or blob:, collect page errors and console errors, wait for load + ~900 ms,
// save preview.jpg (JPEG quality 72), then resize to 360x640 and record whether the page scrolls
// sideways (overflow360). A screenshot under ~6 KB is flagged `blank` (probably one flat colour).
// Results go to logs/shots.json (merged with earlier runs by id).
// This is CommonJS because the global playwright only resolves through require().

'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const COMPONENTS = path.join(ROOT, 'components');
const LOG = path.join(ROOT, 'logs', 'shots.json');
const PAGE_TIMEOUT = 10000;
const BLANK_BYTES = 6000;

function isDir(p) { try { return fs.statSync(p).isDirectory(); } catch { return false; } }
function mtime(p) { try { return fs.statSync(p).mtimeMs; } catch { return 0; } }

function listIds() {
  const ids = [];
  if (!isDir(COMPONENTS)) return ids;
  for (const cat of fs.readdirSync(COMPONENTS).sort()) {
    if (cat.startsWith('.') || !isDir(path.join(COMPONENTS, cat))) continue;
    for (const slug of fs.readdirSync(path.join(COMPONENTS, cat)).sort()) {
      if (!slug.startsWith('.') && isDir(path.join(COMPONENTS, cat, slug))) ids.push(`${cat}/${slug}`);
    }
  }
  return ids;
}

function normaliseId(arg) {
  let s = arg.replace(/\\/g, '/').replace(/\/+$/, '');
  const i = s.lastIndexOf('components/');
  if (i >= 0) s = s.slice(i + 'components/'.length);
  return s.split('/').slice(-2).join('/');
}

// ---- arguments ----
const args = process.argv.slice(2);
let all = false;
let onlyMissing = false;
let noPreview = false;
let concurrency = 4;
const wanted = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--all') all = true;
  else if (a === '--only-missing') onlyMissing = true;
  else if (a === '--no-preview') noPreview = true;
  else if (a === '--concurrency') concurrency = Math.max(1, parseInt(args[++i], 10) || 4);
  else if (a === '--help' || a === '-h') { console.log('usage: node tools/shots.cjs --all | <category>/<slug> ... [--concurrency 4] [--only-missing] [--no-preview]'); process.exit(0); }
  else wanted.push(normaliseId(a));
}
if (!all && wanted.length === 0) {
  console.error('usage: node tools/shots.cjs --all | <category>/<slug> ... [--concurrency 4] [--only-missing] [--no-preview]');
  process.exit(2);
}

let ids = all ? listIds() : wanted;
let skipped = 0;
ids = ids.filter((id) => {
  const dir = path.join(COMPONENTS, id);
  if (!fs.existsSync(path.join(dir, 'index.html'))) { skipped++; return false; }
  if (!onlyMissing) return true;
  const shot = mtime(path.join(dir, 'preview.jpg'));
  const newest = Math.max(...['index.html', 'style.css', 'script.js'].map((f) => mtime(path.join(dir, f))));
  if (shot > newest) { skipped++; return false; }
  return true;
});

// ---- one component on one page ----
async function shoot(page, id, state) {
  const dir = path.join(COMPONENTS, id);
  const result = { id, errors: [], blocked: [], overflow360: false, blank: false, ms: 0 };
  const started = Date.now();
  state.current = result;
  await page.setViewportSize({ width: 900, height: 600 });
  await page.goto(pathToFileURL(path.join(dir, 'index.html')).href, { waitUntil: 'load', timeout: PAGE_TIMEOUT });
  await page.waitForTimeout(900);
  const shot = await page.screenshot({ type: 'jpeg', quality: 72, timeout: PAGE_TIMEOUT });
  if (!noPreview) fs.writeFileSync(path.join(dir, 'preview.jpg'), shot);
  result.blank = shot.length < BLANK_BYTES;
  await page.setViewportSize({ width: 360, height: 640 });
  await page.waitForTimeout(250);
  result.overflow360 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  result.ms = Date.now() - started;
  return result;
}

async function newPage(context, state) {
  const page = await context.newPage();
  page.setDefaultTimeout(PAGE_TIMEOUT);
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (/^(file|data|blob):/i.test(url)) return route.continue();
    if (state.current) state.current.blocked.push(url);
    return route.abort('blockedbyclient');
  });
  page.on('pageerror', (e) => { if (state.current) state.current.errors.push(`pageerror: ${String(e.message || e).split('\n')[0]}`); });
  page.on('console', (m) => { if (m.type() === 'error' && state.current) state.current.errors.push(`console: ${m.text().split('\n')[0]}`); });
  page.on('requestfailed', (r) => {
    const url = r.url();
    if (state.current && /^file:/i.test(url)) state.current.errors.push(`missing file: ${url.split('/components/').pop()}`);
  });
  page.on('dialog', (d) => { if (state.current) state.current.errors.push(`dialog opened: ${d.type()}`); d.dismiss().catch(() => {}); });
  return page;
}

async function main() {
  const t0 = Date.now();
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 });
  const results = [];
  let next = 0;

  async function worker() {
    const state = { current: null };
    let page = await newPage(context, state);
    while (next < ids.length) {
      const id = ids[next++];
      let result;
      let timer;
      try {
        result = await Promise.race([
          shoot(page, id, state),
          new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`timed out after ${PAGE_TIMEOUT / 1000} s`)), PAGE_TIMEOUT + 2000); }),
        ]);
      } catch (err) {
        result = state.current && state.current.id === id ? state.current : { id, errors: [], blocked: [], overflow360: false, blank: false };
        result.errors.push(`failed: ${String(err.message || err).split('\n')[0]}`);
        // A page that hung or crashed is replaced so it cannot hold up the rest of the run.
        await page.close().catch(() => {});
        page = await newPage(context, state);
      } finally {
        clearTimeout(timer);
      }
      result.ms = result.ms || 0;
      result.blocked = [...new Set(result.blocked)];
      state.current = null;
      results.push(result);
      if (results.length % 50 === 0) console.log(`  ... ${results.length}/${ids.length}`);
    }
    await page.close().catch(() => {});
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, ids.length || 1) }, worker));
  await browser.close();

  // Merge with earlier results, dropping components that no longer exist.
  let previous = [];
  try { previous = JSON.parse(fs.readFileSync(LOG, 'utf8')); } catch { previous = []; }
  const byId = new Map(Array.isArray(previous) ? previous.filter((r) => r && r.id && isDir(path.join(COMPONENTS, r.id))).map((r) => [r.id, r]) : []);
  for (const r of results) byId.set(r.id, r);
  const merged = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.writeFileSync(LOG, JSON.stringify(merged, null, 2) + '\n');

  results.sort((a, b) => a.id.localeCompare(b.id));
  let problems = 0;
  for (const r of results) {
    const notes = [];
    if (r.errors.length) notes.push(`errors: ${r.errors.join(' | ')}`);
    if (r.blocked.length) notes.push(`blocked: ${r.blocked.join(', ')}`);
    if (r.overflow360) notes.push('scrolls sideways at 360px');
    if (r.blank) notes.push('screenshot looks blank (under 6 KB)');
    if (notes.length) { problems++; console.log(`${r.id}: ${notes.join('; ')}`); }
  }
  const count = (f) => results.filter(f).length;
  console.log(`shot ${results.length}, skipped ${skipped}, problems ${problems} `
    + `(errors ${count((r) => r.errors.length)}, blocked ${count((r) => r.blocked.length)}, `
    + `overflow360 ${count((r) => r.overflow360)}, blank ${count((r) => r.blank)}) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

main().catch((err) => { console.error(err); process.exit(1); });
