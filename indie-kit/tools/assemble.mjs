#!/usr/bin/env node
/*
 * assemble.mjs: put several indie-kit components on ONE self-contained page.
 *
 * Usage:
 *   node tools/assemble.mjs --out examples/my-page.html [--title "My page"] category/slug category/slug ...
 *
 * For each component, in the order given, it takes:
 *   - the liftable markup between <!-- ik:start --> and <!-- ik:end --> in index.html,
 *     wrapped in its own <section class="ik-page__part" data-ik-part="category/slug">;
 *   - its style.css, minus demo-only rules (rules whose selectors all start with .ik-demo),
 *     all gathered into one <style>;
 *   - its script.js (if any), each in its own <script> after all the markup.
 * The page gets a tiny neutral shell (.ik-page) of its own.
 *
 * It reports, without failing:
 *   - an id used by more than one component on the page;
 *   - any CSS selector not scoped under its component's root class
 *     (the class on the snippet's first element, normally .ik-<pattern>).
 * No dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const out = { out: null, title: 'My indie page', parts: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') out.out = argv[++i];
    else if (a === '--title') out.title = argv[++i];
    else if (a === '-h' || a === '--help') out.help = true;
    else out.parts.push(a);
  }
  return out;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* Split CSS into top-level blocks: { prelude, body } or { at: '@import ...;' }. Comments removed. */
function splitBlocks(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks = [];
  let i = 0;
  while (i < css.length) {
    while (i < css.length && /\s/.test(css[i])) i++;
    if (i >= css.length) break;
    let j = i, quote = null;
    while (j < css.length) {
      const c = css[j];
      if (quote) { if (c === '\\') j++; else if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '{' || c === ';') break;
      j++;
    }
    if (j >= css.length) break;
    const prelude = css.slice(i, j).trim();
    if (css[j] === ';') { blocks.push({ at: prelude + ';' }); i = j + 1; continue; }
    let depth = 1, k = j + 1; quote = null;
    while (k < css.length && depth > 0) {
      const c = css[k];
      if (quote) { if (c === '\\') k++; else if (c === quote) quote = null; }
      else if (c === '"' || c === "'") quote = c;
      else if (c === '{') depth++;
      else if (c === '}') depth--;
      k++;
    }
    blocks.push({ prelude, body: css.slice(j + 1, k - 1) });
    i = k;
  }
  return blocks;
}

function splitSelectors(prelude) {
  const parts = []; let depth = 0, cur = '';
  for (const c of prelude) {
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (c === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

const isDemo = (sel) => /^(html|body)?\.ik-demo(?![\w-])|^(html|body)?\.ik-demo[_-]/.test(sel) || sel.startsWith('.ik-demo');

/* Drop demo-only rules; collect unscoped selectors. Returns rebuilt CSS. */
function processCss(css, rootClasses, report, id) {
  const scopedRe = new RegExp(rootClasses.map((c) => '\\.' + c.replace(/[-]/g, '\\-') + '(?![\\w-])|\\.' + c + '(__|--)').join('|'));
  const walk = (text) => {
    let out = '';
    for (const b of splitBlocks(text)) {
      if (b.at) { out += b.at + '\n'; continue; }
      const p = b.prelude;
      if (/^@(media|supports|container|layer)\b/.test(p)) {
        const inner = walk(b.body);
        if (inner.trim()) out += `${p} {\n${inner}}\n`;
        continue;
      }
      if (p.startsWith('@')) { out += `${p} {${b.body}}\n`; continue; } // @keyframes, @font-face, @property
      const sels = splitSelectors(p);
      if (sels.every(isDemo)) continue;
      for (const s of sels) {
        if (isDemo(s)) continue;
        if (!scopedRe.test(s)) report.unscoped.push(`${id}: "${s}"`);
      }
      out += `${p} {${b.body}}\n`;
    }
    return out;
  };
  return walk(css);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.out || !args.parts.length) {
    console.log('Usage: node tools/assemble.mjs --out <file.html> [--title "..."] <category/slug> ...');
    process.exit(args.help ? 0 : 1);
  }
  const report = { unscoped: [], ids: new Map(), missing: [] };
  const sections = [], styles = [], scripts = [];
  for (const id of args.parts) {
    const dir = path.join(ROOT, 'components', id);
    const htmlFile = path.join(dir, 'index.html');
    if (!fs.existsSync(htmlFile)) { report.missing.push(id); continue; }
    const html = fs.readFileSync(htmlFile, 'utf8');
    const m = html.match(/<!--\s*ik:start\s*-->([\s\S]*?)<!--\s*ik:end\s*-->/);
    if (!m) { report.missing.push(id + ' (no ik:start/ik:end)'); continue; }
    const snippet = m[1].trim();
    let meta = {};
    try { meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')); } catch {}
    const pattern = meta.pattern || id.split('/')[1];
    const firstClass = (snippet.match(/^<[a-z][\w-]*[^>]*\sclass="([^"]+)"/i) || [])[1];
    const rootClasses = [...new Set([`ik-${pattern}`, ...(firstClass ? firstClass.split(/\s+/).filter((c) => c.startsWith('ik-')) : [])])];
    for (const [, v] of snippet.matchAll(/\sid="([^"]+)"/g)) {
      if (!report.ids.has(v)) report.ids.set(v, new Set());
      report.ids.get(v).add(id);
    }
    sections.push(`<section class="ik-page__part" data-ik-part="${esc(id)}">\n${snippet}\n</section>`);
    const cssFile = path.join(dir, 'style.css');
    if (fs.existsSync(cssFile)) styles.push(`/* ==== ${id} ==== */\n` + processCss(fs.readFileSync(cssFile, 'utf8'), rootClasses, report, id));
    const jsFile = path.join(dir, 'script.js');
    if (fs.existsSync(jsFile)) scripts.push(`<script>\n/* ==== ${id} ==== */\n${fs.readFileSync(jsFile, 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);
  }
  const shell = `/* page shell (assemble.mjs) */
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body.ik-page { margin: 0; background: var(--ik-page-bg, #f4f4f2); color: var(--ik-page-ink, #222); font-family: system-ui, sans-serif; line-height: 1.4; overflow-wrap: anywhere; }
.ik-page__main { max-width: 64rem; margin: 0 auto; padding: 1rem clamp(.5rem, 3vw, 2rem); display: flex; flex-direction: column; gap: 1.5rem; }
.ik-page__part { min-width: 0; max-width: 100%; }
.ik-page__part img, .ik-page__part video, .ik-page__part canvas, .ik-page__part svg { max-width: 100%; }
`;
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(args.title)}</title>
<style>
${shell}
${styles.join('\n')}
</style>
</head>
<body class="ik-page">
<main class="ik-page__main">
${sections.join('\n\n')}
</main>
${scripts.join('\n')}
</body>
</html>
`;
  const outFile = path.resolve(args.out);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, page);
  console.log(`wrote ${path.relative(process.cwd(), outFile)} (${sections.length} components)`);
  for (const x of report.missing) console.log(`  MISSING ${x}`);
  for (const [v, set] of report.ids) if (set.size > 1) console.log(`  DUPLICATE id="${v}" in ${[...set].join(', ')}`);
  for (const x of report.unscoped) console.log(`  UNSCOPED ${x}`);
  if (!report.unscoped.length && ![...report.ids.values()].some((s) => s.size > 1)) console.log('  no id clashes, every selector scoped');
}

main();
