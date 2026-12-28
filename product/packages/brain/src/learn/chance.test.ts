import { describe, expect, it } from 'vitest';
import { inventedPage, type Person } from '../fixtures/people.ts';
import type { Kind } from '../words.ts';
import type { By } from './digest.ts';
import { chanceOn, type Shown, sharesOf, takenOf, waysIn } from './ways.ts';

/**
 * What chance alone would bring, counted right (docs/brain/design.md, 4.1): pages thrown at random,
 * where nobody did anything on purpose, must show every kind of way as often as chance says, and no more.
 */
const LIKE: readonly (readonly [Kind, number])[] = [
  ['words', 10],
  ['picture', 10],
  ['link', 3],
];
/** Seven kinds of random page: the ways people's pages differ in size, in what they did and in what they hold. */
const SHAPES: readonly [name: string, person: Person][] = [
  ['tiny pages', { most: 6 }],
  ['large pages', { least: 30, most: 70 }],
  ['little by hand', { hand: 0.08 }],
  ['much by hand', { hand: 0.97 }],
  ['much alike', { kinds: LIKE, hand: 0.6 }],
  ['a few big parts', { parts: 0.08, least: 10, most: 30 }],
  ['kinds swapped for others', { swaps: 0.25, least: 8, most: 30 }],
];

/** How often each way stands on the pages where only a hand could have put it, against how often chance says. */
function oddsOf(person: Person, many: number, seed: string) {
  const pages = Array.from({ length: many }, (_, i) => inventedPage(`${seed} ${i}`, person));
  const told = pages.map((page) => ({ page, ways: waysIn(page) }));
  const hand = (page: ReturnType<typeof waysIn>) =>
    new Set([...page].filter(([, by]) => by.has('hand')).map(([of]) => of));
  const shares = sharesOf(told.map(({ ways }) => hand(ways)));
  const seen = new Map<string, [stood: number, said: number]>();
  const add = (verb: string, at: 0 | 1, by: number) => {
    const known = seen.get(verb) ?? [0, 0];
    known[at] += by;
    seen.set(verb, known);
  };
  for (const { page, ways } of told) {
    const only = (of: string) => {
      const by = ways.get(of);
      return by === undefined || (by.size === 1 && by.has('hand'));
    };
    for (const [of, chance] of chanceOn(page, shares))
      if (only(of)) add(of.split('|')[0] ?? '', 1, chance);
    for (const [of, by] of ways)
      if (by.size === 1 && by.has('hand')) add(of.split('|')[0] ?? '', 0, 1);
  }
  return seen;
}

describe('what chance alone brings', { timeout: 120_000 }, () => {
  it('is what chance says, on seven kinds of random pages', () => {
    for (const [name, person] of SHAPES) {
      const seen = oddsOf(person, 900, `odds ${name}`);
      for (const verb of ['band', 'beside', 'pour', 'swap']) {
        const [stood, said] = seen.get(verb) ?? [0, 0];
        // Only where there is enough to count: a hundred and fifty stood, or were said.
        if (said < 150) continue;
        expect(stood / said, `${name}, ${verb}: ${stood} of ${said.toFixed(0)}`).toBeGreaterThan(
          0.92,
        );
        expect(stood / said, `${name}, ${verb}: ${stood} of ${said.toFixed(0)}`).toBeLessThan(1.08);
      }
      expect(seen.get('beside')?.[1], name).toBeGreaterThan(100);
    }
  });

  it('draws places one after another without putting them back', () => {
    // Two places taken from three, each time a different one: nothing is certain until one is left.
    expect(takenOf(1, 2, 3)).toBeCloseTo(2 / 3, 10);
    expect(takenOf(2, 2, 3)).toBe(1);
    expect(takenOf(1, 2, 4)).toBeCloseTo(1 / 2, 10);
    expect(takenOf(1, 3, 3)).toBe(1);
    expect(takenOf(3, 1, 10)).toBeCloseTo(0.3, 10);
    expect(takenOf(0, 5, 10)).toBe(0);
    expect(takenOf(4, 0, 10)).toBe(0);
    // Taken all at once from a long page, nothing goes above one: the old count of share times places was 2.4.
    expect(takenOf(100, 30, 1225)).toBeLessThan(0.95);
    expect(takenOf(100, 30, 1225)).toBeGreaterThan(0.9);
  });

  it("takes the places others made off the page before it throws a hand's", () => {
    // Five things in one part. The hand made one pair, the others three (our idea twice): of the ten
    // pairs only seven are left for chance, so a pair of the first two is one in seven, not one in ten.
    const thing = (is: Shown['things'][number]['is'], next?: By): Shown['things'][number] => ({
      is,
      band: 0,
      far: 0,
      in: 'hand',
      ...(next ? { next } : {}),
    });
    const page: Shown = {
      v: 1,
      life: [],
      loud: 0,
      full: 0,
      dark: 0,
      warm: 0,
      straight: 0,
      bands: ['one'],
      opens: 'hand',
      things: [
        thing('words'),
        thing('picture', 'hand'),
        thing('link', 'idea'),
        thing('player', 'other'),
        thing('object', 'idea'),
      ],
    };
    const chances = chanceOn(page, { pour: new Map(), swap: new Map() });
    expect(chances.get('beside|picture|words|0')).toBeCloseTo(1 / 7, 10);
    // With nobody else's places taken, the same pair is one in ten.
    const alone: Shown = {
      ...page,
      things: page.things.map((one) => ({
        ...one,
        ...(one.next ? { next: 'hand' as const } : {}),
      })),
    };
    const hand = alone.things.filter((one) => one.next).length;
    expect(
      chanceOn(alone, { pour: new Map(), swap: new Map() }).get('beside|picture|words|0'),
    ).toBeCloseTo(takenOf(1, hand, 10), 10);
  });
});
