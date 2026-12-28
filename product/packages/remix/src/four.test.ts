import { apply, isWordy, newStops } from '@hrizzup/page';
import { shelf as elements } from '@hrizzup/shelf/all';
import { describe, expect, it } from 'vitest';

import { bakery, shelf as made, musician } from './fixtures/pages.ts';
import { type Concept, difference, four, wants } from './four.ts';
import { FOR_ONE_LINE, LINES } from './ideas/lines.ts';
import { PART_IDEAS } from './ideas/parts.ts';
import { SITES } from './ideas/sites.ts';
import { THING_IDEAS } from './ideas/things.ts';
import type { Page } from './page.ts';

const shelf = {
  get: (key: string, version?: number) => made.get(key) ?? elements.get(key, version),
  cards: elements.cards,
};
const pages = { bakery, musician };
const places = (page: Page) => [
  'page',
  ...page.bands.map((b) => b.id),
  ...page.things.map((t) => t.id),
];
/** Asks again and again, the way somebody taps "Four more" until there is nothing left. */
function rounds(page: Page, what: string): Concept[][] {
  const all: Concept[][] = [];
  const shown: string[] = [];
  for (let n = 0; n < 40; n++) {
    const got = four(page, shelf, what, { shown });
    if (!got.length) return all;
    all.push(got);
    shown.push(...got.map((one) => one.id));
  }
  return all;
}
const words = (page: Page) => JSON.stringify([page.name, page.line, page.facts, page.lists]);

describe('four varied concepts', () => {
  for (const [name, page] of Object.entries(pages)) {
    for (const what of places(page)) {
      it(`${name}, ${what}: sound, one step back, nothing lost, never one twice`, () => {
        const all = rounds(page, what);
        expect(all[0]?.length).toBe(4);
        const seen = all.flat().map((one) => one.id);
        expect(new Set(seen).size).toBe(seen.length);
        for (const one of all.flat()) {
          expect(one.ops.length).toBeGreaterThan(0);
          expect([...one.says].length).toBeLessThanOrEqual(80);
          const after = apply(page, one.ops);
          expect(
            newStops(page, after.page, shelf as never, { by: { who: 'code' } }),
            one.id,
          ).toEqual([]);
          expect(apply(after.page, after.back).page).toEqual(page);
          expect(words(after.page)).toBe(words(page));
          expect(after.page).not.toEqual(page);
        }
        // four beside each other are four different kinds
        const [first = []] = all;
        expect(new Set(first.map((one) => one.kind)).size).toBe(4);
      });
    }
  }

  it('four websites differ in how they lie, not in colour', () => {
    for (const page of Object.values(pages)) {
      const first = four(page, shelf, 'page').map((one) => apply(page, one.ops).page);
      for (const [n, one] of first.entries()) {
        expect(one.look.colours).toEqual(page.look.colours);
        for (const other of [page, ...first.slice(n + 1)])
          expect(difference(one, other)).toBeGreaterThan(0.9);
      }
    }
  });

  it('is quick enough to be there with the tap', () => {
    for (const page of Object.values(pages)) four(page, shelf, 'page');
    const from = performance.now();
    let n = 0;
    for (const page of Object.values(pages))
      for (const what of places(page)) {
        four(page, shelf, what);
        n++;
      }
    expect((performance.now() - from) / n).toBeLessThan(40);
  });

  it('works with only the records that are loaded, and says which to load', () => {
    const bare = { get: made.get, cards: elements.cards };
    const id = 't_words000';
    const keys = wants(bakery, bare, id);
    expect(keys.length).toBeGreaterThan(20);
    expect(four(bakery, bare, id).every((one) => !one.is)).toBe(true);
    const loaded = new Set(keys.slice(0, 12));
    const some = {
      get: (key: string, version?: number) =>
        loaded.has(key) ? elements.get(key, version) : made.get(key),
      cards: elements.cards,
    };
    const got = four(bakery, some, id);
    expect(got).toHaveLength(4);
    expect(got.some((one) => one.is && loaded.has(one.is))).toBe(true);
  });

  it('never turns facts or the core of an element into something else', () => {
    const facts = musician.things
      .concat(bakery.things)
      .filter((one) => /^(core\/|own\/facts)/.test(one.is));
    expect(facts.length).toBeGreaterThan(1);
    for (const thing of facts) {
      const page = musician.things.includes(thing) ? musician : bakery;
      for (const one of rounds(page, thing.id).flat()) expect(one.is).toBeUndefined();
    }
  });
});

describe('the lines under them', () => {
  const short = (label: string) => {
    const n = label.split(/\s+/).length;
    expect(n, label).toBeGreaterThanOrEqual(3);
    expect(n, label).toBeLessThanOrEqual(7);
    expect(label.length, label).toBeLessThanOrEqual(39);
  };
  it('every element of the shelf has one, and nothing else does', () => {
    expect(Object.keys(LINES).sort()).toEqual(elements.cards.map((one) => one.key).sort());
    for (const key of FOR_ONE_LINE) expect(LINES[key]).toBeDefined();
    Object.values(LINES).forEach(short);
  });
  it('and so does every idea of our own', () => {
    const all = [...THING_IDEAS, ...PART_IDEAS, ...SITES];
    for (const one of all) short(one.label);
    expect(new Set(all.map((one) => one.id)).size).toBe(all.length);
  });
});

it('one thing fills a screen: a second one gets a screen of its own, with the words that belong to it', () => {
  for (const page of Object.values(pages)) {
    for (const what of places(page)) {
      for (const one of rounds(page, what).flat()) {
        const after = apply(page, one.ops).page;
        for (const band of after.bands.filter((b) => b.way === 'full')) {
          const large = after.things.filter((t) => t.band === band.id && !isWordy(t));
          expect(large.length, `${what} ${one.id}`).toBeLessThan(2);
        }
      }
    }
  }
});
