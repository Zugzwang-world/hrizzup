// build-sites.mjs - turns the site catalogue into per-site recipes that point at kit components.
//
// Usage (from /home/user/indie-kit, after node tools/build-index.mjs or at any time):
//   node tools/build-sites.mjs
//
// Reads catalog/sites/*.json and components/*/*/meta.json (read only; nothing in components/
// is changed) and writes:
//   catalog/SITES.md       a short explanation and counts, an index of sites, then one section per
//                          site that has elements, most elements first: name (linked), summary,
//                          aesthetics, palette, fonts, layout, the whole-page template built from it
//                          (if any), and a table of its elements. Each row links the kit components
//                          for that pattern: first those whose sources cite this site ("rebuilt from
//                          this site"), then up to three others with the same pattern.
//   catalog/recipes.json   one entry per site: {site, url, summary, aesthetics, palette, fonts, layout,
//                          template, elements: [{pattern, desc, rebuilt_here: [ids], components: [ids]}]}.
//                          `template` is the id of the templates/ component whose source is this site,
//                          or null. Meant for an AI builder assembling "a page like site X" from kit parts.
// Site patterns may carry a "new:" prefix; it is dropped before matching meta.json patterns.
// Sites are matched by host name, ignoring "www.", a trailing slash and http versus https.
// Broken JSON files are skipped and listed; they never stop the build.

import path from 'node:path';
import {
  ROOT, COMPONENTS, listComponentIds, readJSON, loadResearch, writeFileIfChanged,
} from './lib.mjs';

const OTHERS = 3; // other components with the same pattern, per element

// "https://www.Foo.neocities.org/page/" or "foo.neocities.org" -> "foo.neocities.org"
function hostOf(value) {
  let s = String(value || '').trim().toLowerCase();
  if (!s) return '';
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  s = s.split(/[/?#]/)[0].replace(/:\d+$/, '').replace(/\.$/, '');
  return s.replace(/^www\./, '');
}

const stripNew = (p) => String(p || '').trim().replace(/^new:\s*/, '');
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()) : []);
const str = (v) => (typeof v === 'string' ? v.trim() : '');

// ---------- components ----------
const comps = [];
const brokenMeta = [];
const noMeta = [];
for (const id of listComponentIds()) {
  const r = readJSON(path.join(COMPONENTS, id, 'meta.json'));
  if (!r.ok && r.error === 'missing') { noMeta.push(id); continue; } // folder still being built
  if (!r.ok || !r.value || typeof r.value !== 'object' || Array.isArray(r.value)) {
    brokenMeta.push(`components/${id}/meta.json: ${r.ok ? 'not an object' : r.error}`);
    continue;
  }
  const m = r.value;
  const hosts = new Set();
  for (const s of Array.isArray(m.sources) ? m.sources : []) {
    if (!s || typeof s !== 'object') continue;
    for (const h of [hostOf(s.site), hostOf(s.url)]) if (h) hosts.add(h);
  }
  comps.push({
    id,
    name: str(m.name) || id.split('/')[1],
    category: id.split('/')[0],
    pattern: stripNew(m.pattern),
    observed: m.provenance === 'observed',
    hosts,
  });
}
const byPattern = new Map();
for (const c of comps) {
  if (!byPattern.has(c.pattern)) byPattern.set(c.pattern, []);
  byPattern.get(c.pattern).push(c);
}
// Stable order for "other" picks: observed builds first, then by id.
for (const arr of byPattern.values()) arr.sort((a, b) => (b.observed - a.observed) || a.id.localeCompare(b.id));
const compById = new Map(comps.map((c) => [c.id, c]));

// ---------- sites ----------
const { sites, broken: brokenSites } = loadResearch();
const recipes = [];
let elementCount = 0;
let elementsLinked = 0;
let rebuiltCount = 0;
for (const s of sites) {
  const host = hostOf(s.url) || hostOf(s.site);
  const template = comps
    .filter((c) => c.category === 'templates' && c.hosts.has(host))
    .map((c) => c.id).sort()[0] || null;
  const elements = [];
  for (const e of s.elements) {
    if (!e || typeof e !== 'object') continue;
    const raw = str(e.pattern);
    if (!raw) continue;
    const pattern = stripNew(raw);
    const same = byPattern.get(pattern) || [];
    const rebuilt = same.filter((c) => c.hosts.has(host)).map((c) => c.id);
    const others = same.filter((c) => !rebuilt.includes(c.id)).slice(0, OTHERS).map((c) => c.id);
    elementCount++;
    rebuiltCount += rebuilt.length ? 1 : 0;
    if (rebuilt.length || others.length) elementsLinked++;
    elements.push({
      pattern, new: raw.startsWith('new:'), category: str(e.category), desc: str(e.desc),
      standout: e.standout === true, rebuilt_here: rebuilt, components: others,
    });
  }
  recipes.push({
    site: String(s.site),
    url: str(s.url) || `https://${host}/`,
    title: str(s.title),
    summary: str(s.summary),
    aesthetics: list(s.aesthetics),
    palette: list(s.palette),
    fonts: list(s.fonts),
    layout: str(s.layout),
    notable: str(s.notable),
    template,
    elements,
  });
}
recipes.sort((a, b) => (b.elements.length - a.elements.length) || a.site.localeCompare(b.site));
const withContent = recipes.filter((r) => r.elements.length > 0);
const withTemplate = recipes.filter((r) => r.template).length;

// ---------- recipes.json ----------
const jsonOut = recipes.map((r) => ({
  site: r.site,
  url: r.url,
  summary: r.summary,
  aesthetics: r.aesthetics,
  palette: r.palette,
  fonts: r.fonts,
  layout: r.layout,
  template: r.template,
  elements: r.elements.map((e) => ({ pattern: e.pattern, desc: e.desc, rebuilt_here: e.rebuilt_here, components: e.components })),
}));
writeFileIfChanged(path.join(ROOT, 'catalog', 'recipes.json'), JSON.stringify(jsonOut, null, 2) + '\n');

// ---------- SITES.md ----------
const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
const text = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const linkText = (v) => text(v).replace(/([[\]])/g, '\\$1');
const mdUrl = (u) => String(u).trim().replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
const safeUrl = (u) => (/^https?:\/\//i.test(String(u)) ? mdUrl(u) : '');
const anchor = (site) => 'site-' + String(site).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const compLink = (id) => `[${linkText(compById.get(id)?.name || id)}](../components/${id}/)`;
const siteLink = (r) => {
  const u = safeUrl(r.url);
  return u ? `[${linkText(r.site)}](${u})` : linkText(r.site);
};

let md = '# indie-kit site recipes\n\n'
  + 'Every catalogued indie site, broken down into the kit components that rebuild its parts. '
  + 'For each site: what it is, its look (aesthetics, palette, fonts, layout), the whole-page template '
  + 'built from it if there is one, and a table of the elements we recorded there. In each row, '
  + 'components marked "rebuilt from this site" cite this very site in their sources; the others '
  + 'share the pattern. Everything in the kit is original: a site is only cited as the place a '
  + 'pattern was seen. The same data, for tools, is in `catalog/recipes.json`.\n\n'
  + 'Generated by `node tools/build-sites.mjs`; do not edit by hand.\n\n'
  + `- Sites catalogued: ${recipes.length} (${withContent.length} with recorded elements)\n`
  + `- Elements recorded: ${elementCount}\n`
  + `- Elements with at least one kit component: ${elementsLinked}\n`
  + `- Elements rebuilt from their own site: ${rebuiltCount}\n`
  + `- Sites with a whole-page template: ${withTemplate}\n\n`;

md += '## Index\n\n| Site | Elements | Template | Summary |\n|---|---|---|---|\n';
for (const r of withContent) {
  md += `| [${cell(linkText(r.site))}](#${anchor(r.site)}) | ${r.elements.length} | `
    + `${r.template ? cell(compLink(r.template)) : ''} | ${cell(r.summary)} |\n`;
}
const empty = recipes.filter((r) => r.elements.length === 0);
if (empty.length) {
  md += `\nNo elements recorded (${empty.length}): `
    + empty.map((r) => siteLink(r)).join(', ') + '.\n';
}

for (const r of withContent) {
  md += `\n<a id="${anchor(r.site)}"></a>\n\n## ${siteLink(r)}\n\n`;
  if (r.title && r.title !== r.site) md += `Title: ${text(r.title)}\n\n`;
  if (r.summary) md += `${text(r.summary)}\n\n`;
  const facts = [];
  if (r.aesthetics.length) facts.push(`- Aesthetics: ${r.aesthetics.map(text).join(', ')}`);
  if (r.palette.length) facts.push(`- Palette: ${r.palette.map((p) => '`' + text(p).replace(/`/g, '') + '`').join(' ')}`);
  if (r.fonts.length) facts.push(`- Fonts: ${r.fonts.map(text).join(', ')}`);
  if (r.layout) facts.push(`- Layout: ${text(r.layout)}`);
  if (r.notable) facts.push(`- Notable: ${text(r.notable)}`);
  facts.push(`- Whole-page template: ${r.template ? compLink(r.template) : 'none yet'}`);
  md += facts.join('\n') + '\n\n';
  md += '| Pattern | What it does here | Kit components |\n|---|---|---|\n';
  for (const e of r.elements) {
    const links = [
      ...e.rebuilt_here.map((id) => `${compLink(id)} (rebuilt from this site)`),
      ...e.components.map(compLink),
    ];
    const pat = '`' + e.pattern.replace(/`/g, '') + '`' + (e.new ? ' (new)' : '') + (e.standout ? ' ★' : '');
    md += `| ${cell(pat)} | ${cell(e.desc)} | ${links.length ? cell(links.join(', ')) : 'none yet'} |\n`;
  }
}
writeFileIfChanged(path.join(ROOT, 'catalog', 'SITES.md'), md);

// ---------- report ----------
console.log(`sites ${recipes.length} (with elements ${withContent.length}, with template ${withTemplate}), `
  + `elements ${elementCount}, with at least one kit component ${elementsLinked}, rebuilt from own site ${rebuiltCount}, `
  + `components read ${comps.length}`);
if (noMeta.length) console.log(`skipped ${noMeta.length} component folder(s) with no meta.json yet`);
const bad = [...brokenSites.map((b) => `${b.file}: ${b.error}`), ...brokenMeta];
if (bad.length) {
  console.log(`skipped ${bad.length} broken file(s):`);
  for (const b of bad) console.log(`  ${b}`);
}
