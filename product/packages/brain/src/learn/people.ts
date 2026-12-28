import { hash } from '../chance.ts';
import type { Way } from '../page.ts';
import { WAYS } from '../ways.ts';
import { KINDS, LISTED } from '../words.ts';
import { type Shown, type WayKey, waysIn, wordOf } from './ways.ts';

/**
 * Who counts as one person, and how unlike the others their page is (docs/brain/design.md, 4.1). One
 * voice, a crowd that came from one place on one day, a page and its copies: each is one.
 */

/** One record as the store hands it out: who and which crowd are numbers without a meaning. */
export type Read = {
  voice: number;
  crowd: number;
  kind: 'page' | 'remix';
  /** The day it came. */
  came: string;
  digest: Shown;
  /** The one that stood before its owner's last change. */
  before: Shown | null;
};

/** One record with the ways on it. */
export type Told = Read & {
  /** What stands on it, and that with its day in front. */
  holds: string;
  text: string;
  ways: ReturnType<typeof waysIn>;
  /** What was done by hand. */
  byHand: ReadonlySet<WayKey>;
};

/** One person: their records, the oldest first. */
export type One = { records: Told[] };

/** The same page is the same text, in whatever order its fields came. */
function textOf(page: Shown | null): string {
  if (!page) return '';
  const { life, loud, full, dark, warm, straight, bands, opens, things } = page;
  const rows = things.map((thing) =>
    [thing.is, thing.band, thing.far, thing.in, thing.next, thing.list]
      .concat([thing.pour, thing.was, thing.swap])
      .join(),
  );
  return [life, loud, full, dark, warm, straight, bands, opens, ...rows].join(';');
}

/** The oldest first; of one day, in an order that has nothing to do with who they are or what they hold. */
export function read(records: readonly Read[]): Told[] {
  return records
    .map((record): Told => {
      const holds = `${record.kind} ${textOf(record.digest)} ${textOf(record.before)}`;
      const text = `${record.came} ${hash(holds)} ${holds}`;
      const ways = waysIn(record.digest);
      const byHand = [...ways].filter(([, by]) => by.has('hand')).map(([of]) => of);
      return { ...record, holds, text, ways, byHand: new Set(byHand.sort()) };
    })
    .sort((a, b) => (a.text < b.text ? -1 : a.text > b.text ? 1 : 0));
}

const COPY = { least: 8, shared: 0.9 } as const;

/**
 * What stands where on a page, as pieces of two things standing next to each other: each with its kind,
 * how its part lies, who put it there and who made it a neighbour. A copy keeps the pieces, with what was
 * added in between; two beginners who put similar things down hold almost none of them in common.
 */
function piecesOf({ things, bands }: Shown, words: Map<string, number>): number[] {
  const marks = things.map((thing) =>
    [wordOf(thing), thing.far, bands[thing.band] ?? '', thing.in, thing.next ?? '']
      .concat([thing.pour ?? '', thing.was ?? '', thing.swap ?? ''])
      .join(),
  );
  const pieces = marks.map((mark, i) => {
    const isSame = i > 0 && things[i - 1]?.band === things[i]?.band;
    const piece = `${isSame ? marks[i - 1] : ''}|${mark}`;
    const known = words.get(piece);
    if (known !== undefined) return known;
    words.set(piece, words.size);
    return words.size - 1;
  });
  return pieces.sort((a, b) => a - b);
}

/** How many pieces two sorted lists share, each counted as often as both have it. */
function sharedBy(a: readonly number[], b: readonly number[]): number {
  let [i, j, both] = [0, 0, 0];
  while (i < a.length && j < b.length) {
    const [x, y] = [a[i] as number, b[j] as number];
    if (x === y) {
      both += 1;
      i += 1;
      j += 1;
    } else if (x < y) i += 1;
    else j += 1;
  }
  return both;
}

/** Nine in ten of what stands on the smaller page stands on the larger, and the larger has little more. */
function isCopy(a: readonly number[], b: readonly number[]): boolean {
  const [small, large] = a.length < b.length ? [a, b] : [b, a];
  if (small.length < COPY.shared * large.length) return false;
  return sharedBy(small, large) >= COPY.shared * small.length;
}

/**
 * Which person each record is. Records that share a voice or a crowd belong together, and how many people
 * they are is the most pairs of a voice and a crowd that can be taken without sharing either: so a
 * single person can't become many by publishing from everybody's address, nor can many become one.
 */
function peopleOf(records: readonly Told[]): number[] {
  const nodes = new Map<string, number>();
  const nodeOf = (name: string): number => {
    const known = nodes.get(name);
    if (known !== undefined) return known;
    nodes.set(name, nodes.size);
    return nodes.size - 1;
  };
  const edges = records.map(({ voice, crowd }) => ({
    v: nodeOf(`v${voice}`),
    c: nodeOf(`c${crowd}`),
  }));
  const group = Array.from({ length: nodes.size }, (_, i) => i);
  const groupOf = (i: number): number => {
    let at = i;
    while (group[at] !== at) at = group[at] as number;
    group[i] = at;
    return at;
  };
  for (const { v, c } of edges) {
    group[Math.max(groupOf(v), groupOf(c))] = Math.min(groupOf(v), groupOf(c));
  }
  const clusters = new Map<number, number[]>();
  edges.forEach(({ v }, i) => {
    const at = groupOf(v);
    clusters.set(at, [...(clusters.get(at) ?? []), i]);
  });
  const person = new Array<number>(records.length).fill(0);
  let many = 0;
  for (const mine of clusters.values()) {
    const found = pairsIn(mine.map((i) => edges[i] as (typeof edges)[number]));
    mine.forEach((i, at) => {
      person[i] = many + (found[at] as number);
    });
    many += Math.max(...found) + 1;
  }
  return person;
}

/**
 * For each edge of a cluster the person it is: a pair that is taken, or the person whose voice or crowd it
 * shares. Pairs are taken in the order the records come, and a person is numbered by its first edge.
 */
function pairsIn(edges: readonly { v: number; c: number }[]): number[] {
  const crowdsOf = new Map<number, number[]>();
  for (const { v, c } of edges) {
    const held = crowdsOf.get(v) ?? [];
    if (!held.includes(c)) held.push(c);
    crowdsOf.set(v, held);
  }
  const holder = new Map<number, number>();
  const find = (v: number, seen: Set<number>): boolean => {
    for (const c of crowdsOf.get(v) ?? []) {
      if (seen.has(c)) continue;
      seen.add(c);
      const other = holder.get(c);
      if (other === undefined || find(other, seen)) {
        holder.set(c, v);
        return true;
      }
    }
    return false;
  };
  for (const v of crowdsOf.keys()) find(v, new Set());
  // Each pair is a person, numbered by the first edge that has both its voice and its crowd.
  const first = new Map<string, number>();
  edges.forEach(({ v, c }, i) => {
    if (holder.get(c) === v && !first.has(`${v}.${c}`)) first.set(`${v}.${c}`, i);
  });
  const numbered = new Map(
    [...first].sort((a, b) => a[1] - b[1]).map(([name], at) => [name, at] as const),
  );
  const ofVoice = new Map<number, number>();
  const ofCrowd = new Map<number, number>();
  for (const [c, v] of holder) {
    const at = numbered.get(`${v}.${c}`) as number;
    ofVoice.set(v, at);
    ofCrowd.set(c, at);
  }
  return edges.map(({ v, c }) => {
    const own = numbered.get(`${v}.${c}`);
    if (own !== undefined) return own;
    return Math.min(
      ofVoice.get(v) ?? Number.POSITIVE_INFINITY,
      ofCrowd.get(c) ?? Number.POSITIVE_INFINITY,
    );
  });
}

/** Everything one person made, as one: their voices and crowds, and the pages that copy theirs. */
export function onesOf(records: readonly Told[]): One[] {
  const person = peopleOf(records);
  const words = new Map<string, number>();
  const lumps = new Map<number, number>();
  const firsts: { pieces: number[]; lump: number }[] = [];
  records.forEach((record, i) => {
    const mine = person[i] as number;
    if (record.byHand.size < COPY.least || lumps.has(mine)) return;
    // A page joins the first page of a lump, never a page that only copies another: copies don't chain.
    const pieces = piecesOf(record.digest, words);
    const found = firsts.find((one) => isCopy(pieces, one.pieces));
    lumps.set(mine, found?.lump ?? mine);
    if (!found) firsts.push({ pieces, lump: mine });
  });
  const ones = new Map<number, One>();
  records.forEach((record, i) => {
    const mine = person[i] as number;
    const root = lumps.get(mine) ?? mine;
    const one = ones.get(root);
    if (one) one.records.push(record);
    else ones.set(root, { records: [record] });
  });
  return [...ones.values()];
}

/** A page in the few numbers that distance needs: what lies on it and how, as bits, and its five measures. */
export type Place = { kinds: number; lies: number; measures: readonly number[] };

export function placeOf({ things, bands, ...page }: Shown): Place {
  let kinds = 0;
  let lies = 0;
  for (const thing of things) {
    kinds |= 1 << KINDS.indexOf(thing.is);
    if (thing.list) lies |= 1 << LISTED.indexOf(thing.list);
  }
  for (const way of bands) lies |= 1 << (LISTED.length + WAYS.indexOf(way as Way));
  return { kinds, lies, measures: [page.loud, page.full, page.dark, page.warm, page.straight] };
}

function bits(of: number): number {
  let n = of - ((of >>> 1) & 0x55555555);
  n = (n & 0x33333333) + ((n >>> 2) & 0x33333333);
  return Math.imul((n + (n >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

/** How unlike two pages are, from 0 to 1: half by what lies on them and how, half by how they feel. */
export function between(a: Place, b: Place): number {
  const all = bits(a.kinds | b.kinds) + bits(a.lies | b.lies);
  const both = bits(a.kinds & b.kinds) + bits(a.lies & b.lies);
  let apart = 0;
  for (let i = 0; i < 5; i += 1)
    apart += Math.abs((a.measures[i] as number) - (b.measures[i] as number));
  return (all === 0 ? 0 : 1 - both / all) / 2 + apart / 1000;
}

/** One page for each person, their newest: ten pages of one person tell of one. The newest first. */
export function newestOf(ones: readonly One[]): { one: number; came: string; place: Place }[] {
  return ones
    .flatMap(({ records }, one) => {
      const page = records.findLast((record) => record.kind === 'page');
      return page ? [{ one, page }] : [];
    })
    .sort((a, b) => (a.page.text < b.page.text ? 1 : a.page.text > b.page.text ? -1 : 0))
    .map(({ one, page }) => ({ one, came: page.came, place: placeOf(page.digest) }));
}

const UNLIKE = { from: 40, nearest: 5 } as const;

/** The people whose page lies in the quarter farthest from the five nearest to it. */
export function unlikeOthers(newest: ReturnType<typeof newestOf>): Set<number> {
  if (newest.length < UNLIKE.from) return new Set();
  const near = newest.map(() => new Array<number>(UNLIKE.nearest).fill(Number.POSITIVE_INFINITY));
  const keep = (into: number[], value: number) => {
    let at = UNLIKE.nearest - 1;
    if (value >= (into[at] as number)) return;
    while (at > 0 && value < (into[at - 1] as number)) {
      into[at] = into[at - 1] as number;
      at -= 1;
    }
    into[at] = value;
  };
  for (let i = 0; i < newest.length; i += 1) {
    const { place } = newest[i] as (typeof newest)[number];
    for (let j = i + 1; j < newest.length; j += 1) {
      const apart = between(place, (newest[j] as (typeof newest)[number]).place);
      keep(near[i] as number[], apart);
      keep(near[j] as number[], apart);
    }
  }
  const apart = near.map((five) => five.reduce((sum, one) => sum + one, 0));
  // Strictly farther than three quarters of them, so where all are alike nobody is unlike the others.
  const bar = apart.toSorted((a, b) => a - b)[Math.ceil(apart.length * 0.75) - 1] as number;
  return new Set(newest.filter((_, i) => (apart[i] as number) > bar).map(({ one }) => one));
}

const REACH = { windows: 4, pages: 50, falls: 0.99 } as const;

/**
 * How far apart the newest pages stand, in four windows from old to new, and whether they have come
 * closer three times running. Then the brain reaches further (CHARTER.md, 6.4).
 */
export function reachOf(newest: ReturnType<typeof newestOf>): { apart: number[]; reach: 1 | 2 } {
  if (newest.length < REACH.windows * REACH.pages) return { apart: [], reach: 1 };
  const apart = Array.from({ length: REACH.windows }, (_, i) => {
    const window = newest.slice(i * REACH.pages, (i + 1) * REACH.pages);
    const all: number[] = [];
    for (const [at, one] of window.entries())
      for (const other of window.slice(at + 1)) all.push(between(one.place, other.place));
    return all.sort((a, b) => a - b).reduce((sum, one) => sum + one, 0) / all.length;
  }).reverse();
  const isFalling = apart.slice(1).every((now, i) => {
    const before = apart[i] as number;
    return now < before && now <= before * REACH.falls;
  });
  return { apart, reach: isFalling ? 2 : 1 };
}
