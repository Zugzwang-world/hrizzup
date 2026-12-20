import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { type Copy, listCopies } from '../../scripts/copies.ts';
import { defaultSettings } from '../contract/samples.ts';
import type { ElementRecord, Field } from '../contract/types.ts';
import { wordsOf } from '../contract/words.ts';
import { allRecords, versionKey } from './index.ts';

const copies = new Map(listCopies().map((copy) => [versionKey(copy.key, copy.version), copy]));
const normalise = (text: string): string => text.replace(/\s+/g, ' ').trim();

type Meta = {
  id: string;
  name: string;
  summary: string;
  provenance: string;
  sources: { site: string; url: string; note: string }[];
  seen_on: { site: string; url: string; note: string }[];
  tokens: { [name: string]: string };
  js: boolean;
};

const metaOf = (copy: Copy): Meta => JSON.parse(copy.files['meta.json'] as string) as Meta;
const slugOf = (record: ElementRecord): string => record.key.split('/')[1] as string;

/** Every declaration of a custom property in the kit's stylesheet: the root's, each variant's, whitespace-normalised. */
function declarations(css: string): { selector: string; prop: string; value: string }[] {
  const out: { selector: string; prop: string; value: string }[] = [];
  postcss.parse(css).walkDecls(/^--ik-/, (decl) => {
    out.push({
      selector: (decl.parent as postcss.Rule).selector,
      prop: decl.prop,
      value: normalise(decl.value),
    });
  });
  return out;
}

/** The text of the element's root, once the markers are cut out, with the markup's tags taken off. */
function rootText(html: string): string {
  const between = /<!--\s*ik:start\s*-->([\s\S]*?)<!--\s*ik:end\s*-->/.exec(html)?.[1] ?? '';
  return (
    between
      // A tag gives nothing but the words of its aria-label (the drawing's description is a slot too).
      .replace(/<[^>]*>/g, (tag) => {
        const label = /aria-label="([^"]*)"/.exec(tag)?.[1];
        return label === undefined ? ' ' : ` ${label} `;
      })
      .replace(/&amp;/g, '&')
      .replace(/&rsquo;/g, '\u2019')
      .replace(/&#9790;/g, '\u263e')
      .replace(/&hellip;/g, '\u2026')
      .replace(/&#9733;/g, '\u2605')
      .replace(/\s+/g, ' ')
  );
}

/** Modifier classes that are parts of the drawing, not a choice a person makes. */
const FIXED_MODIFIERS: { readonly [key: string]: readonly string[] } = {
  'widgets/moon-phase': ['dim', 'lit'], // the two crater groups the script fills
};

const optionNames = (field: Field): string[] => {
  if (field.kind === 'choice') return field.options.map((option) => option.name);
  if (field.kind === 'list') return optionNames(field.of);
  if (field.kind === 'group') return Object.values(field.fields).flatMap(optionNames);
  return [];
};

/** T3: each record against its kit copy. */
describe.each(
  allRecords.map((record) => [versionKey(record.key, record.version), record] as const),
)('%s against its kit copy', (name, record) => {
  const copy = copies.get(name) as Copy;
  const meta = metaOf(copy);

  it('has a copy', () => {
    expect(copy).toBeDefined();
    expect(copy.key).toBe(record.key);
    expect(copy.version).toBe(record.version);
  });

  it('says what meta.json says: name, summary, provenance and every source, both kinds, in order', () => {
    expect(meta.id).toBe(record.key);
    expect(record.name).toBe(meta.name);
    expect(record.summary).toBe(meta.summary);
    expect(record.provenance).toBe(meta.provenance);
    expect(record.sources).toEqual([
      ...meta.sources.map((source) => ({ kind: 'source', ...source })),
      ...meta.seen_on.map((source) => ({ kind: 'seen_on', ...source })),
    ]);
  });

  it('has exactly meta.json\u2019s tokens, with its labels as they are', () => {
    expect(Object.keys(record.tokens).sort()).toEqual(Object.keys(meta.tokens).sort());
    for (const [token, spec] of Object.entries(record.tokens)) {
      expect(spec.label, token).toBe(meta.tokens[token]);
    }
  });

  it('has each default as the root rule declares it, a choice\u2019s default option\u2019s value included', () => {
    const all = declarations(copy.files['style.css'] as string);
    const root = all.filter((item) => item.selector.trim() === `.ik-${slugOf(record)}`);
    for (const [token, spec] of Object.entries(record.tokens)) {
      const declared = root.find((item) => item.prop === token)?.value;
      expect(declared, `${token} on the root`).toBeDefined();
      if (spec.type === 'choice') {
        expect(
          normalise(spec.options.find((option) => option.name === spec.default)?.value ?? ''),
          token,
        ).toBe(declared);
      } else {
        expect(normalise(spec.default), token).toBe(declared);
      }
    }
  });

  it('has, for a choice token, every value the kit declares for it and no other', () => {
    const all = declarations(copy.files['style.css'] as string);
    for (const [token, spec] of Object.entries(record.tokens)) {
      if (spec.type !== 'choice') continue;
      const declared = new Set(all.filter((item) => item.prop === token).map((item) => item.value));
      const options = spec.options.map((option) => normalise(option.value));
      expect(new Set(options), token).toEqual(declared);
      expect(options.length, `${token} has an option for each`).toBe(declared.size);
    }
  });

  it('has a behaviour exactly when meta.json says js', () => {
    expect(record.behaviour !== false).toBe(meta.js);
    expect(Object.hasOwn(copy.files, 'script.js')).toBe(meta.js);
  });

  it('names the kit\u2019s commit and path as kit.json does', () => {
    expect(record.kit).toEqual({ commit: copy.kitJson.commit, path: copy.kitJson.path });
  });

  it('has a slot for every data-ik-* setting on the root, and an option for every modifier class the kit uses', () => {
    const html = copy.files['index.html'] as string;
    const slug = slugOf(record);
    const settings = [...html.matchAll(/\sdata-ik-([a-z-]+)=/g)].map((match) =>
      (match[1] as string).replace(/-/g, '_'),
    );
    for (const setting of settings) {
      // A setting of the demo page's own (data-ik-... outside the element) would fail here, and should.
      expect(Object.hasOwn(record.slots, setting), `data-ik-${setting}`).toBe(true);
    }
    const options = new Set(Object.values(record.slots).flatMap(optionNames));
    const css = copy.files['style.css'] as string;
    const modifiers = new Set(
      [
        ...`${html}\n${css}`.matchAll(
          new RegExp(`ik-${slug}(?:__[a-z0-9-]+?)?--([a-z0-9-]+)`, 'g'),
        ),
      ].map((match) => match[1] as string),
    );
    for (const modifier of modifiers) {
      if (FIXED_MODIFIERS[record.key]?.includes(modifier)) continue;
      expect(options.has(modifier), `--${modifier}`).toBe(true);
    }
  });

  it('has defaults whose words appear, in order, in the text of the kit\u2019s own element', () => {
    const text = rootText(copy.files['index.html'] as string);
    let at = 0;
    for (const word of wordsOf(record, defaultSettings(record).slots)) {
      const found = text.indexOf(normalise(word), at);
      expect(found, `"${word}" after position ${at}`).toBeGreaterThanOrEqual(0);
      at = found;
    }
  });
});

describe('what the kit keeps in script.js', () => {
  it('has the moon\u2019s eight jokes as its record\u2019s defaults, in the order of the phases', () => {
    const copy = copies.get('widgets/moon-phase@1') as Copy;
    const script = copy.files['script.js'] as string;
    const jokes = [
      ...(/const JOKES = \[([\s\S]*?)\];/.exec(script)?.[1] ?? '').matchAll(/'((?:[^'\\]|\\.)*)'/g),
    ].map((m) => m[1]);
    const names = [
      ...(/const NAMES = \[([\s\S]*?)\];/.exec(script)?.[1] ?? '').matchAll(/'([^']*)'/g),
    ].map((m) => m[1]);
    const record = allRecords.find((item) => item.key === 'widgets/moon-phase') as ElementRecord;
    const defaults = defaultSettings(record).slots.jokes as { [phase: string]: string };
    expect(names).toHaveLength(8);
    expect(Object.keys(defaults)).toEqual(
      names.map((phase) => (phase as string).toLowerCase().replace(/ /g, '_')),
    );
    expect(Object.values(defaults)).toEqual(jokes);
  });

  it('has the hemisphere default as the markup\u2019s data-ik-hemisphere', () => {
    const copy = copies.get('widgets/moon-phase@1') as Copy;
    const record = allRecords.find((item) => item.key === 'widgets/moon-phase') as ElementRecord;
    expect(/data-ik-hemisphere="([a-z]+)"/.exec(copy.files['index.html'] as string)?.[1]).toBe(
      defaultSettings(record).slots.hemisphere,
    );
  });

  it('has the blog\u2019s filter drawn from its posts: every tag the kit\u2019s filter offers is one a default post carries', () => {
    const copy = copies.get('content/blog-post-list@1') as Copy;
    const record = allRecords.find(
      (item) => item.key === 'content/blog-post-list',
    ) as ElementRecord;
    const offered = [...(copy.files['index.html'] as string).matchAll(/data-tag="([a-z0-9-]+)"/g)]
      .map((m) => m[1])
      .filter((tag) => tag !== 'all');
    const posts = defaultSettings(record).slots.posts as { tags: string[] }[];
    expect([...new Set(posts.flatMap((post) => post.tags))].sort()).toEqual([...offered].sort());
  });
});
