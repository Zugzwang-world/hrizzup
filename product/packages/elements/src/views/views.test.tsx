// @vitest-environment happy-dom

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { listCopies } from '../../scripts/copies.ts';
import { checkRecordSettings } from '../contract/check.ts';
import { defaultSettings, longestSettings, shortestSettings } from '../contract/samples.ts';
import type { ElementRecord, Field } from '../contract/types.ts';
import { allRecords, versionKey } from '../records/index.ts';
import { PlacedElement } from '../render/placed.tsx';
import { prepareElements } from '../render/prepare.ts';
import { parseFragment } from './dom.ts';
import { viewMarkup } from './draw.ts';

/**
 * T29 (design, section 16): each view's root, samples, IDs, classes, links and headings, and the proof that a
 * person's text, in an attribute or between tags, reaches the page as text and never as markup.
 */

const copies = new Map(listCopies().map((copy) => [versionKey(copy.key, copy.version), copy]));
const keyOf = (record: ElementRecord) => versionKey(record.key, record.version);
const slugOf = (record: ElementRecord) => record.key.split('/')[1] as string;
const drawn = (record: ElementRecord, slots: unknown, instance = 'default') =>
  parseFragment(viewMarkup(keyOf(record), slots, { instance }));

/** Every element in a drawing, the root included. */
function everything(roots: Element[]): Element[] {
  return roots.flatMap((root) => [root, ...root.querySelectorAll('*')]);
}

/** Every ID in a drawing, and every reference to one (rule 10.6). */
function idsAndReferences(roots: Element[]): { ids: string[]; references: string[] } {
  const ids: string[] = [];
  const references: string[] = [];
  for (const element of everything(roots)) {
    const id = element.getAttribute('id');
    if (id !== null) ids.push(id);
    for (const name of ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls']) {
      references.push(...(element.getAttribute(name) ?? '').split(/\s+/).filter(Boolean));
    }
    const href = element.getAttribute('href');
    if (href?.startsWith('#') && href.length > 1) references.push(href.slice(1));
    for (const attribute of element.attributes) {
      for (const match of attribute.value.matchAll(/url\(#([^)]+)\)/g)) {
        references.push(match[1] as string);
      }
    }
  }
  return { ids, references };
}

/** The value of every choice field set to the option `index` (wrapping), through lists and groups. */
function withOptions(field: Field, value: unknown, index: number): unknown {
  switch (field.kind) {
    case 'choice':
      return field.options[index % field.options.length]?.name;
    case 'list':
      return (value as unknown[]).map((item) => withOptions(field.of, item, index));
    case 'group':
      return Object.fromEntries(
        Object.entries(field.fields).map(([name, inner]) => [
          name,
          withOptions(inner, (value as { [name: string]: unknown })[name], index),
        ]),
      );
    default:
      return value;
  }
}

/** The most options any choice field in a field, at any depth, offers. */
function optionsIn(field: Field): number {
  switch (field.kind) {
    case 'choice':
      return field.options.length;
    case 'list':
      return optionsIn(field.of);
    case 'group':
      return Math.max(0, ...Object.values(field.fields).map(optionsIn));
    default:
      return 0;
  }
}

/** The slots of a record's longest sample, every choice set to its `index`th option. */
function slotsWithOptions(record: ElementRecord, index: number): { [name: string]: unknown } {
  const slots = longestSettings(record).slots as { [name: string]: unknown };
  return Object.fromEntries(
    Object.entries(record.slots).map(([name, field]) => [
      name,
      withOptions(field, slots[name], index),
    ]),
  );
}

/** How many `link` values and `profile_link` values a sample holds, and how many of them are `''`. */
function linkValues(
  field: Field,
  value: unknown,
): { link: number; profile: number; empty: number } {
  const total = { link: 0, profile: 0, empty: 0 };
  const add = (inner: { link: number; profile: number; empty: number }) => {
    total.link += inner.link;
    total.profile += inner.profile;
    total.empty += inner.empty;
  };
  if (field.kind === 'link' || field.kind === 'profile_link') {
    if (value === '') total.empty += 1;
    else if (field.kind === 'link') total.link += 1;
    else total.profile += 1;
  } else if (field.kind === 'list') {
    for (const item of value as unknown[]) add(linkValues(field.of, item));
  } else if (field.kind === 'group') {
    for (const [name, inner] of Object.entries(field.fields)) {
      add(linkValues(inner, (value as { [name: string]: unknown })[name]));
    }
  }
  return total;
}

function linksOf(record: ElementRecord, slots: unknown) {
  const total = { link: 0, profile: 0, empty: 0 };
  for (const [name, field] of Object.entries(record.slots)) {
    const inner = linkValues(field, (slots as { [name: string]: unknown })[name]);
    total.link += inner.link;
    total.profile += inner.profile;
    total.empty += inner.empty;
  }
  return total;
}

describe('every view', () => {
  for (const record of allRecords) {
    const key = keyOf(record);
    describe(key, () => {
      const defaults = defaultSettings(record).slots;
      const longest = longestSettings(record).slots;
      const shortest = shortestSettings(record).slots;

      it('is one root carrying ik-<slug> and a token override’s style, and never an h1', () => {
        const token = Object.keys(record.tokens)[0] as string;
        const roots = parseFragment(
          viewMarkup(key, defaults, { style: { [token]: '#123456' } as never }),
        );
        expect(roots).toHaveLength(1);
        const root = roots[0] as Element;
        expect(root.classList.contains(`ik-${slugOf(record)}`)).toBe(true);
        expect(root.getAttribute('style')).toBe(`${token}:#123456`);
        for (const slots of [defaults, longest, shortest]) {
          expect(everything(drawn(record, slots)).filter((el) => el.tagName === 'H1')).toEqual([]);
        }
        expect(parseFragment(viewMarkup(key, defaults))[0]?.hasAttribute('style')).toBe(false);
      });

      it('draws the longest and the shortest samples, the same text every time', () => {
        for (const slots of [defaults, longest, shortest]) {
          const first = viewMarkup(key, slots);
          expect(first.length).toBeGreaterThan(20);
          expect(viewMarkup(key, slots)).toBe(first);
        }
      });

      it('shares no ID between two copies, and every reference resolves inside its own copy', () => {
        const a = idsAndReferences(drawn(record, longest, 'first'));
        const b = idsAndReferences(drawn(record, longest, 'second'));
        expect(new Set(a.ids).size, 'IDs in one copy are unique').toBe(a.ids.length);
        expect(a.ids.filter((id) => b.ids.includes(id))).toEqual([]);
        for (const side of [a, b]) {
          expect(side.references.filter((reference) => !side.ids.includes(reference))).toEqual([]);
        }
        expect(a.ids.every((id) => id.endsWith('--first'))).toBe(true);
        expect(b.ids.every((id) => id.endsWith('--second'))).toBe(true);
      });

      it('emits only classes the kit’s own files hold, whichever option is picked', () => {
        const copy = copies.get(key);
        const known = new Set<string>();
        for (const match of (copy?.files['style.css'] ?? '').matchAll(/\.(ik-[a-z0-9_-]+)/g)) {
          known.add(match[1] as string);
        }
        for (const match of (copy?.files['index.html'] ?? '').matchAll(/class="([^"]*)"/g)) {
          for (const name of (match[1] as string).split(/\s+/)) known.add(name);
        }
        const options = Math.max(1, ...Object.values(record.slots).map(optionsIn));
        const emitted = new Set<string>();
        for (let index = 0; index < options; index++) {
          for (const element of everything(drawn(record, slotsWithOptions(record, index)))) {
            for (const name of element.classList) emitted.add(name);
          }
        }
        expect([...emitted].filter((name) => !known.has(name))).toEqual([]);
        expect(emitted.size).toBeGreaterThan(0);
      });

      it('gives every address an href and a rel in the longest sample, and none to one that isn’t set', () => {
        const expected = linksOf(record, longest);
        const anchors = everything(drawn(record, longest)).filter((el) => el.tagName === 'A');
        expect(anchors.filter((a) => !a.hasAttribute('href') || !a.hasAttribute('rel'))).toEqual(
          [],
        );
        expect(anchors.filter((a) => a.getAttribute('rel') === 'me ugc noopener')).toHaveLength(
          expected.profile,
        );
        expect(anchors.filter((a) => a.getAttribute('rel') === 'ugc noopener')).toHaveLength(
          expected.link,
        );
        expect(anchors).toHaveLength(expected.profile + expected.link);

        const notSet = linksOf(record, defaults);
        const plain = everything(drawn(record, defaults)).filter(
          (el) => el.tagName === 'A' && !el.hasAttribute('href'),
        );
        expect(plain.filter((a) => a.hasAttribute('rel'))).toEqual([]);
        expect(plain).toHaveLength(notSet.empty);
      });
    });
  }
});

/** A person's words that are really markup. Both must come out as text. */
const HOSTILE = ['<script>alert(1)</script>', '"><img src=x onerror=alert(1)>'] as const;

/** A record's settings with every text and long text replaced, through lists and groups. */
function withText(field: Field, value: unknown, text: string): unknown {
  switch (field.kind) {
    case 'text':
    case 'long_text':
      return field.kind === 'text' && field.pattern === 'slug' ? value : text;
    case 'list':
      return (value as unknown[]).map((item) => withText(field.of, item, text));
    case 'group':
      return Object.fromEntries(
        Object.entries(field.fields).map(([name, inner]) => [
          name,
          withText(inner, (value as { [name: string]: unknown })[name], text),
        ]),
      );
    default:
      return value;
  }
}

describe('a person’s text', () => {
  for (const text of HOSTILE) {
    for (const record of allRecords) {
      it(`reaches ${keyOf(record)} as text, never markup: ${text}`, () => {
        const slots = Object.fromEntries(
          Object.entries(record.slots).map(([name, field]) => [
            name,
            withText(
              field,
              (defaultSettings(record).slots as { [name: string]: unknown })[name],
              text,
            ),
          ]),
        );
        const html = viewMarkup(keyOf(record), slots);
        // Whatever the page does with it, no element of ours came from it.
        const drawing = everything(parseFragment(html));
        expect(drawing.filter((el) => ['SCRIPT', 'IMG'].includes(el.tagName))).toEqual([]);
        expect(
          drawing.flatMap((el) => [...el.attributes].filter((a) => a.name.startsWith('on'))),
        ).toEqual([]);
        expect(html).not.toContain('<script');
        expect(html).not.toContain('<img');
        if (record.words.length > 0) {
          // The words are on the page, written out as text: every character of the markup escaped.
          expect(html).toContain(
            text
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;'),
          );
        }
      });
    }
  }

  it('also holds through the renderer, as a stored and validated value', () => {
    const record = allRecords.find((r) => r.key === 'content/about-me-card') as ElementRecord;
    const base = defaultSettings(record).slots as { [name: string]: unknown };
    const settings = {
      tokens: {},
      slots: { ...base, name: HOSTILE[0], avatar_label: HOSTILE[1], caption: HOSTILE[1] },
    };
    expect(checkRecordSettings(record, settings).ok, 'a person may store these words').toBe(true);
    const { elements } = prepareElements([
      { key: record.key, version: record.version, settings, instance: 'default' },
    ]);
    const element = elements[0];
    if (!element?.ok) throw new Error('prepared');
    const html = renderToStaticMarkup(<PlacedElement element={element} />);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('aria-label="&quot;&gt;&lt;img src=x onerror=alert(1)&gt;"');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<img');
    expect(everything(parseFragment(html)).filter((el) => el.tagName === 'IMG')).toEqual([]);
  });

  it('never makes an address of anything but a checked address', () => {
    const record = allRecords.find((r) => r.key === 'content/about-me-card') as ElementRecord;
    const base = defaultSettings(record).slots as { links: { label: string; href: string }[] };
    for (const href of [
      'javascript:alert(1)',
      ' https://example.com/',
      'JavaScript:alert(1)',
      '//evil.example/',
    ]) {
      const html = viewMarkup(keyOf(record), {
        ...base,
        links: [{ label: 'x', href }],
      });
      const anchors = everything(parseFragment(html)).filter((el) => el.tagName === 'A');
      expect(anchors).toHaveLength(1);
      expect(anchors[0]?.hasAttribute('href'), href).toBe(false);
      expect(anchors[0]?.hasAttribute('rel'), href).toBe(false);
    }
  });
});
