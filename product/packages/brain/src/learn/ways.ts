import { type LearntWay, wayId } from '../ways.ts';
import type { Goes, Word } from '../words.ts';
import type { By, Digest } from './digest.ts';

/**
 * What people did on one page, told as ways, and how often chance alone would have brought each of them
 * there (docs/brain/design.md, 4.1). Only what a hand did counts.
 */

/** A way without where it lives: `beside|map|words|0`. */
export type WayKey = string;

const key = (verb: LearntWay[0], a: string, b: string, far: 0 | 1): WayKey =>
  `${verb}|${a}|${b}|${far}`;

export function wayOf(of: WayKey, home: readonly Goes[] = []): LearntWay {
  const [verb, a, b, far] = of.split('|');
  return [verb as LearntWay[0], a as Word, b as Word, far === '1' ? 1 : 0, home];
}
export const idOf = (of: WayKey): string => wayId(wayOf(of));

/** A record as learning reads it: without what was only for the gate. */
export type Shown = Omit<Digest, 'own' | 'minutes'>;

const wordOf = (thing: Shown['things'][number]): Word => thing.list ?? thing.is;
const either = (a: 0 | 1, b: 0 | 1): 0 | 1 => (a || b ? 1 : 0);

/** Every way that stands on a page, with everybody who had a hand in one of its places. */
export function waysIn(page: Shown): Map<WayKey, Set<By>> {
  const found = new Map<WayKey, Set<By>>();
  const stands = (of: WayKey, by: By) => {
    const known = found.get(of);
    if (known) known.add(by);
    else found.set(of, new Set([by]));
  };
  page.things.forEach((thing, i) => {
    const word = wordOf(thing);
    const lies = page.bands[thing.band];
    if (i === 0) stands(key('first', word, '', thing.far), page.opens);
    if (lies) stands(key('band', word, lies, 0), thing.in);
    const before = page.things[i - 1];
    if (thing.next && before) {
      const [a, b] = [word, wordOf(before)].sort() as [Word, Word];
      if (a !== b) stands(key('beside', a, b, either(thing.far, before.far)), thing.next);
    }
    if (thing.list && thing.pour) stands(key('pour', thing.list, thing.is, thing.far), thing.pour);
    if (thing.was && thing.swap) stands(key('swap', thing.was, thing.is, 0), thing.swap);
  });
  return found;
}

/** How often each kind comes up among everybody's own pours and swaps, from 0 to 1. */
export type Shares = { pour: ReadonlyMap<string, number>; swap: ReadonlyMap<string, number> };

/** `pour|dated|map|1` tells of `map|1`: the share is the kind's, whatever the list was. */
const intoOf = (of: WayKey): string => of.split('|').slice(2).join('|');

/** From what each person did, once for each: a pair somebody made ten times is one pair. */
export function sharesOf(people: readonly ReadonlySet<WayKey>[]): Shares {
  const share = (verb: 'pour' | 'swap') => {
    const counts = new Map<string, number>();
    let all = 0;
    for (const did of people) {
      for (const of of did) {
        if (!of.startsWith(`${verb}|`)) continue;
        const into = intoOf(of);
        counts.set(into, (counts.get(into) ?? 0) + 1);
        all += 1;
      }
    }
    return new Map([...counts].map(([into, count]) => [into, count / all]));
  };
  return { pour: share('pour'), swap: share('swap') };
}

const atMostOne = (value: number): number => Math.min(1, value);

/**
 * What chance would bring on a page: everything stays where it is, and only what lies beside what, or in
 * which part, is thrown again. Ways it could never bring are left out.
 */
export function chanceOn(page: Shown, shares: Shares): Map<WayKey, number> {
  const chances = new Map<WayKey, number>();
  const { things } = page;
  const of = new Map<Word, [near: number, far: number]>();
  for (const thing of things) {
    const count = of.get(wordOf(thing)) ?? [0, 0];
    count[thing.far] += 1;
    of.set(wordOf(thing), count);
  }
  const words = [...of.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  // By hand among all such places, on a page where nobody else made one of them.
  const byHand = (share: number, hand: number, all: number): number => {
    const h = atMostOne(share * hand);
    return h === 0 ? 0 : h / (h + 1 - atMostOne(share * all));
  };
  const add = (one: WayKey, chance: number) => {
    if (chance > 0) chances.set(one, chance);
  };

  const neighbours = things.filter((thing) => thing.next);
  const next = neighbours.filter((thing) => thing.next === 'hand').length;
  const pairs = (things.length * (things.length - 1)) / 2;
  if (next > 0) {
    for (const [i, [a, [aNear, aFar]]] of words.entries()) {
      for (const [b, [bNear, bFar]] of words.slice(i + 1)) {
        const near = aNear * bNear;
        const far = (aNear + aFar) * (bNear + bFar) - near;
        add(key('beside', a, b, 0), byHand(near / pairs, next, neighbours.length));
        add(key('beside', a, b, 1), byHand(far / pairs, next, neighbours.length));
      }
    }
  }
  for (const lies of new Set(page.bands)) {
    const inside = things.filter((thing) => page.bands[thing.band] === lies);
    const hand = inside.filter((thing) => thing.in === 'hand').length;
    if (hand === 0) continue;
    for (const [word, [near, far]] of words) {
      add(key('band', word, lies, 0), byHand((near + far) / things.length, hand, inside.length));
    }
  }
  if (page.opens === 'hand') {
    for (const [word, counts] of words) {
      for (const far of [0, 1] as const)
        add(key('first', word, '', far), counts[far] / things.length);
    }
  }
  const thrown = (verb: 'pour' | 'swap', from: readonly string[]) => {
    for (const word of new Set(from)) {
      const times = from.filter((one) => one === word).length;
      for (const [into, share] of shares[verb]) {
        if (verb === 'swap' && into === `${word}|0`) continue;
        add(`${verb}|${word}|${into}`, atMostOne(share * times));
      }
    }
  };
  thrown(
    'pour',
    things.flatMap((thing) => (thing.pour === 'hand' && thing.list ? [thing.list] : [])),
  );
  thrown(
    'swap',
    things.flatMap((thing) => (thing.swap === 'hand' && thing.was ? [thing.was] : [])),
  );
  return chances;
}
