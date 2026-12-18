// enrich.mjs - adds "where it was seen" from the research catalogue to common-pattern components.
//
// Usage (from /home/user/indie-kit):
//   node tools/enrich.mjs            change the files
//   node tools/enrich.mjs --dry-run  only say what would change
//
// For every component whose meta.provenance is "common-pattern":
//   - meta.json gets "seen_on": up to 6 research observations of its pattern (replaced if present;
//     everything else kept, 2-space JSON, short lists kept on one line);
//   - the body of README.md's "## Seen on" section becomes "Common indie-web pattern; no single source." plus, when
//     anything was seen, a bulleted list of [site](url) - note.
// Components with provenance "observed" are never touched. Running it twice changes nothing.

import fs from 'node:fs';
import path from 'node:path';
import { COMPONENTS, listComponentIds, readJSON, readText, loadResearch, observations, seenOnFor } from './lib.mjs';

const dryRun = process.argv.includes('--dry-run');

// JSON with 2-space indent; arrays of plain values stay on one line when short, as in SPEC.md.
function pretty(value, indent = '') {
  const inner = indent + '  ';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (value.every((v) => v === null || typeof v !== 'object')) {
      const flat = `[${value.map((v) => JSON.stringify(v)).join(', ')}]`;
      if (flat.length + indent.length <= 100) return flat;
    }
    return `[\n${value.map((v) => inner + pretty(v, inner)).join(',\n')}\n${indent}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) return '{}';
    return `{\n${keys.map((k) => `${inner}${JSON.stringify(k)}: ${pretty(value[k], inner)}`).join(',\n')}\n${indent}}`;
  }
  return JSON.stringify(value);
}

const mdText = (s) => String(s).replace(/\s+/g, ' ').trim().replace(/([[\]])/g, '\\$1');
const mdUrl = (u) => String(u).trim().replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');

function seenOnBody(seenOn) {
  let body = 'Common indie-web pattern; no single source.\n';
  if (seenOn.length) {
    body += '\nOur survey of popular Neocities sites saw versions of it on:\n\n';
    for (const s of seenOn) body += `- [${mdText(s.site)}](${mdUrl(s.url)}) - ${String(s.note).replace(/\s+/g, ' ').trim()}\n`;
  }
  return body;
}

// Replaces the text between "## Seen on" and the next "## " heading. Returns null if there is no such section.
function rewriteReadme(readme, body) {
  const lines = readme.split('\n');
  const start = lines.findIndex((l) => l.trim() === '## Seen on');
  if (start < 0) return null;
  let end = start + 1;
  while (end < lines.length && !/^#{1,2} /.test(lines[end])) end++;
  const tail = lines.slice(end);
  const middle = body.replace(/\n+$/, '').split('\n');
  return [...lines.slice(0, start + 1), ...middle, ...(tail.length ? [''] : []), ...tail].join('\n');
}

const { sites, broken } = loadResearch();
const obs = observations(sites);
let changed = 0;
let looked = 0;
const notes = [];

for (const id of listComponentIds()) {
  const dir = path.join(COMPONENTS, id);
  const metaPath = path.join(dir, 'meta.json');
  const r = readJSON(metaPath);
  if (!r.ok) { if (r.error !== 'missing') notes.push(`${id}: meta.json unreadable, skipped`); continue; }
  const meta = r.value;
  if (!meta || typeof meta !== 'object' || meta.provenance !== 'common-pattern') continue;
  looked++;

  const seenOn = seenOnFor(meta.pattern, obs);
  const nextMeta = { ...meta, seen_on: seenOn };
  const metaText = pretty(nextMeta) + '\n';
  const oldMetaText = readText(metaPath);
  const metaChanged = oldMetaText !== metaText;

  const readmePath = path.join(dir, 'README.md');
  const readme = readText(readmePath);
  let readmeText = readme;
  if (readme === null) notes.push(`${id}: no README.md, only meta.json updated`);
  else {
    readmeText = rewriteReadme(readme, seenOnBody(seenOn));
    if (readmeText === null) { notes.push(`${id}: README.md has no "## Seen on" section, left alone`); readmeText = readme; }
  }
  const readmeChanged = readme !== null && readmeText !== readme;

  if (metaChanged || readmeChanged) {
    changed++;
    if (!dryRun) {
      if (metaChanged) fs.writeFileSync(metaPath, metaText);
      if (readmeChanged) fs.writeFileSync(readmePath, readmeText);
    }
  }
}

for (const n of notes) console.log(n);
for (const b of broken) console.log(`research file skipped: ${b.file}: ${b.error}`);
console.log(`${dryRun ? 'would change' : 'changed'} ${changed} of ${looked} common-pattern components`);
