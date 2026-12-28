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

export const wordOf = (thing: Shown['things'][number]): Word => thing.list ?? thing.is;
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

/**
 * How often each kind comes up among everybody's own pours and swaps, from 0 to 1. A swap can never end
 * where it began, so what a swap lands on is told as the odds before that: see `sharesOf`.
 */
export type Shares = { pour: ReadonlyMap<string, number>; swap: ReadonlyMap<string, number> };

/** `pour|dated|map|1` tells of `map|1`: the share is the kind's, whatever the list was. */
const intoOf = (of: WayKey): string => of.split('|').slice(2).join('|');
const fromOf = (of: WayKey): string => of.split('|')[1] as string;
const kindOf = (into: string): string => into.split('|')[0] as string;

/**
 * From what each person did, once for each: a pair somebody made ten times is one pair. A swap lands on
 * what it lands on only among the kinds it didn't begin as, so the odds of a kind are found by asking
 * which odds, with each swap thrown again until it lands elsewhere, would give what people did.
 */
export function sharesOf(people: readonly ReadonlySet<WayKey>[]): Shares {
  const share = (verb: 'pour' | 'swap') => {
    const counts = new Map<string, number>();
    const origins = new Map<string, number>();
    let all = 0;
    for (const did of people) {
      for (const of of did) {
        if (!of.startsWith(`${verb}|`)) continue;
        const into = intoOf(of);
        counts.set(into, (counts.get(into) ?? 0) + 1);
        origins.set(fromOf(of), (origins.get(fromOf(of)) ?? 0) + 1);
        all += 1;
      }
    }
    return { counts, origins, all };
  };
  const pours = share('pour');
  const swaps = share('swap');
  const odds = new Map([...swaps.counts].map(([into, count]) => [into, count / swaps.all]));
  const kinds = [...new Set([...swaps.origins.keys(), ...[...odds.keys()].map(kindOf)])].sort();
  for (let round = 0; round < 12 && odds.size > 1; round += 1) {
    const seen = new Map(odds);
    const lands = (into: string) => {
      let others = 0;
      for (const kind of kinds) {
        if (kind !== kindOf(into)) {
          others += (swaps.origins.get(kind) ?? 0) / swaps.all / (1 - (seen.get(`${kind}|0`) ?? 0));
        }
      }
      return others || 1;
    };
    const next = [...seen.keys()].sort().map((into) => {
      return [into, (swaps.counts.get(into) ?? 0) / swaps.all / lands(into)] as const;
    });
    const total = next.reduce((all, [, one]) => all + one, 0);
    for (const [into, one] of next) odds.set(into, Math.min(0.95, one / total));
  }
  return {
    pour: new Map([...pours.counts].map(([into, count]) => [into, count / pours.all])),
    swap: odds,
  };
}

/**
 * How likely it is that at least one of `draws` places, taken one after another without putting back,
 * is one of `of` among `places`.
 */
export function takenOf(of: number, draws: number, places: number): number {
  if (of <= 0 || draws <= 0) return 0;
  let missed = 1;
  for (let i = 0; i < draws; i += 1) {
    const left = places - i;
    if (left <= of) return 1;
    missed *= 1 - of / left;
  }
  return 1 - missed;
}

/**
 * Two places that share a thing (it has only two sides) lie beside each other together less often than
 * two that don't, which drawing without putting back doesn't know: thrown again by the thousand, three
 * quarters of what it misses is the right amount to add back (checked on seven kinds of invented pages
 * in chance.test.ts, whose odds it must keep within a few in a hundred).
 */
const SIDES = 0.75;
/** At least one of `draws` neighbours is a pair of these `a` and `b` things, of which `t` pairs are possible. */
function besides(a: number, b: number, t: number, draws: number, places: number): number {
  const hyper = takenOf(t, draws, places);
  if (hyper === 0 || hyper === 1 || places < 2) return hyper;
  const AB = a * b;
  const shared = AB === 0 ? 0 : ((a * (b * (b - 1)) + b * (a * (a - 1))) / 2) * (t / AB);
  const both = (draws / places) * ((draws - 1) / (places - 1));
  return Math.min(1, hyper + SIDES * shared * both * (1 - hyper));
}

/**
 * What chance would bring on a page: everything stays where it is, and only what lies beside what, or in
 * which part, is thrown again, as many places as a hand made, taken one after another from what the
 * others' places leave. Ways it could never bring are left out.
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
  const add = (one: WayKey, chance: number) => {
    if (chance > 0) chances.set(one, chance);
  };

  const neighbours = things.filter((thing) => thing.next);
  const next = neighbours.filter((thing) => thing.next === 'hand').length;
  // Any two things could lie side by side; those the others put side by side are taken already.
  const pairs = (things.length * (things.length - 1)) / 2 - (neighbours.length - next);
  if (next > 0) {
    for (const [i, [a, [aNear, aFar]]] of words.entries()) {
      for (const [b, [bNear, bFar]] of words.slice(i + 1)) {
        const near = aNear * bNear;
        const far = (aNear + aFar) * (bNear + bFar) - near;
        add(key('beside', a, b, 0), besides(aNear, bNear, near, next, pairs));
        add(key('beside', a, b, 1), besides(aNear + aFar, bNear + bFar, far, next, pairs));
      }
    }
  }
  for (const lies of new Set(page.bands)) {
    const inside = things.filter((thing) => page.bands[thing.band] === lies);
    const hand = inside.filter((thing) => thing.in === 'hand').length;
    if (hand === 0) continue;
    const places = things.length - (inside.length - hand);
    for (const [word, [near, far]] of words) {
      add(key('band', word, lies, 0), takenOf(near + far, hand, places));
    }
  }
  if (page.opens === 'hand') {
    for (const [word, counts] of words) {
      for (const far of [0, 1] as const)
        add(key('first', word, '', far), counts[far] / things.length);
    }
  }
  // Each pour, each swap is thrown by itself, so many of one kind are that many throws.
  const thrown = (verb: 'pour' | 'swap', from: readonly string[]) => {
    for (const word of new Set(from)) {
      const times = from.filter((one) => one === word).length;
      for (const [into, share] of shares[verb]) {
        if (verb === 'swap' && kindOf(into) === word) continue;
        const odds = verb === 'swap' ? share / (1 - (shares.swap.get(`${word}|0`) ?? 0)) : share;
        add(`${verb}|${word}|${into}`, 1 - (1 - Math.min(1, odds)) ** times);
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
