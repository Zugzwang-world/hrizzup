import { beforeAll, describe, expect, it } from 'vitest';
import { LIVES, pageWith, people, reads } from '../fixtures/people.ts';
import type { LearntWay } from '../ways.ts';
import { wayId } from '../ways.ts';
import { learn } from './learn.ts';
import { between, newestOf, onesOf, placeOf, type Read, read } from './people.ts';
import { chanceOn, type Shown, sharesOf, waysIn } from './ways.ts';

const MAP = ['beside', 'map', 'words'] as const;
const ID = wayId([...MAP, 0, []] as unknown as LearntWay);
const maps = (many: number): Read[] =>
  reads(Array.from({ length: many }, (_, i) => pageWith(MAP, 'hand', LIVES[i % 3])));

/** The same with its keys in another order, as a database hands them back. */
function turned<T>(what: T): T {
  if (Array.isArray(what)) return what.map(turned) as T;
  if (!what || typeof what !== 'object') return what;
  return Object.fromEntries(
    Object.entries(what)
      .reverse()
      .map(([key, one]) => [key, turned(one)]),
  ) as T;
}

describe('what learning reads', () => {
  describe('is the same', () => {
    // Learning three times over takes a busy machine longer than one test may take.
    let [said, inAnotherOrder, withTheGatesNumbers] = ['', '', ''];
    beforeAll(() => {
      const all = people(60, 'order', { hand: 0.9 });
      const told = (from: Read[], struck: string[]) => JSON.stringify(learn(from, struck));
      said = told(all, ['ps', 'twice']);
      inAnotherOrder = told(turned(all).reverse(), ['twice', 'ps']);
      const more = all.map((one) => ({ ...one, digest: { ...one.digest, own: 9, minutes: 60 } }));
      withTheGatesNumbers = told(more, ['twice', 'ps']);
    }, 60_000);

    it('in whatever order the store hands out rows and keys', () => {
      expect(said).toContain('ways');
      expect(inAnotherOrder).toBe(said);
    });

    it('with the gate’s two numbers still in there: nothing reads them', () => {
      expect(withTheGatesNumbers).toBe(said);
    });
  });

  it('hears a remix as its maker, and measures how alike pages are by pages only', () => {
    const both = maps(10).flatMap((one): Read[] => [one, { ...one, kind: 'remix' }]);
    expect(onesOf(read(both))).toHaveLength(10);
    const remixes = maps(10).map((one): Read => ({ ...one, kind: 'remix' }));
    expect(learn(remixes, []).knowledge.ways.map(wayId)).toEqual([ID]);
    expect(newestOf(onesOf(read(remixes)))).toEqual([]);
    expect(newestOf(onesOf(read(both)))).toHaveLength(10);
  });

  it('takes a way for kept when the page moved on around it, and for gone when it is gone', () => {
    const near = pageWith(['beside', 'picture', 'words']);
    // The page is about something else now, so the same two things have come to be from far away.
    const far: Shown = { ...near, things: near.things.map((one) => ({ ...one, far: 1 })) };
    const dose = (now: Shown) => {
      const records = reads(Array(50).fill(near)).map((one) => ({
        ...one,
        digest: now,
        before: near,
      }));
      return learn(records, []).knowledge.dose['words-find-picture'] ?? 1;
    };
    expect(dose(far)).toBeGreaterThanOrEqual(1);
    expect(dose(pageWith(null))).toBeLessThan(0.8);
  });
});

describe('ways and chance', () => {
  it('two neighbours are one way, whichever comes first, and two alike are none', () => {
    const page = pageWith(MAP);
    expect([...waysIn(page).keys()]).toContain('beside|map|words|0');
    const alike = page.things.map((thing, i) => ({
      ...{ is: 'words' as const, band: 0, far: 0 as const, in: thing.in },
      ...(i ? { next: 'hand' as const } : {}),
    }));
    const ways = [...waysIn({ ...page, bands: ['one'], things: alike }).keys()];
    expect(ways.filter((way) => way.startsWith('beside'))).toEqual([]);
  });

  it('chance is counted right: thrown again and again, a page brings a way as often as it says', () => {
    // Eight things in one part, all put down by hand in any order.
    const is = ['map', 'words', 'words', 'picture', 'picture', 'link', 'player', 'paper'] as const;
    const page = (order: readonly number[]): Shown => ({
      ...pageWith(null),
      bands: ['one'],
      things: order.map((at, i) => ({
        ...{ is: is[at] ?? 'words', band: 0, far: 0, in: 'hand' },
        ...(i ? { next: 'hand' } : {}),
      })),
    });
    let state = 7;
    const next = () => {
      state = (state * 48271) % 2147483647;
      return state / 2147483647;
    };
    const times = 4000;
    let met = 0;
    for (let i = 0; i < times; i += 1) {
      const order = is.map((_, at) => ({ at, by: next() })).sort((a, b) => a.by - b.by);
      if (waysIn(page(order.map(({ at }) => at))).has('beside|map|words|0')) met += 1;
    }
    const all = page(is.map((_, at) => at));
    const said = chanceOn(all, sharesOf([])).get('beside|map|words|0') ?? 0;
    // It takes each place by itself, which is a little too much, never too little.
    expect(said).toBeGreaterThan((met / times) * 0.97);
    expect(said).toBeLessThan((met / times) * 1.25);
  });

  it('pages are as far apart as what lies on them and how they feel', () => {
    const page = pageWith(null);
    const place = placeOf(page);
    expect(between(place, place)).toBe(0);
    const other: Shown = {
      ...page,
      ...{ loud: 0, full: 0, dark: 100, warm: 0, straight: 0 },
      bands: ['free'],
      things: [{ is: 'toy or game', band: 0, far: 0, in: 'other' }],
    };
    expect(between(place, placeOf(other))).toBeGreaterThan(0.7);
    expect(between(place, placeOf(other))).toBe(between(placeOf(other), place));
    expect(between(place, placeOf(other))).toBeLessThanOrEqual(1);
  });
});
