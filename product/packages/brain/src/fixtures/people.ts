import { toldLife } from '../card.ts';
import { chance } from '../chance.ts';
import type { By, DigestThing } from '../learn/digest.ts';
import type { Read } from '../learn/people.ts';
import type { Shown } from '../learn/ways.ts';
import type { Way } from '../page.ts';
import { GOES, type Goes, type Kind, type Listed, type Word } from '../words.ts';

/**
 * Invented people for the learning, as the store hands them out. They put their things down anywhere,
 * so whatever the brain finds among them that nobody was told to do is a mistake of the brain's.
 */

/** How common things are on their pages, roughly as on real ones: words and pictures most, a map seldom. */
const KINDS: readonly [Kind, number][] = [
  ['words', 20],
  ['picture', 18],
  ['sign or title', 9],
  ['link', 6],
  ['player', 5],
  ['object', 5],
  ['paper', 5],
  ['wall or shelf', 4],
  ['machine or screen', 3],
  ['box or drawer', 3],
  ['map', 3],
  ['clock or counter', 2],
  ['toy or game', 2],
  ['room', 2],
];
const LISTS: readonly [Listed, number][] = [
  ['plain', 8],
  ['noted', 4],
  ['dated', 4],
  ['priced', 3],
  ['pictured', 3],
  ['linked', 2],
  ['counted', 1],
  ['sounding', 1],
];
/** What a list lies in, when nobody has an opinion. */
const HOLD: readonly [Kind, number][] = [
  ['list', 10],
  ['wall or shelf', 3],
  ['paper', 3],
  ['box or drawer', 2],
  ['clock or counter', 1],
  ['map', 1],
];
const LIE: readonly [Way, number][] = [
  ['one', 10],
  ['side', 5],
  ['grid', 3],
  ['full', 3],
  ['strip', 2],
  ['list', 2],
];

export const LIVES = toldLife(GOES);

/** What some people do on purpose: a way, and how many of ten who could do it do. */
export type Habit = {
  way: readonly [verb: 'beside' | 'band' | 'first' | 'pour' | 'swap', a: Word, b: Word | Way | ''];
  share: number;
  /** Whose hand it looks like: ideas of ours that were taken are `idea`. */
  by?: By;
  lives?: readonly Goes[];
};

type Next = () => number;
function from<T>(all: readonly (readonly [T, number])[], next: Next): T {
  let at = next() * all.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [one, weight] of all) {
    at -= weight;
    if (at < 0) return one;
  }
  return (all[0] as readonly [T, number])[0];
}

export type Person = {
  life?: Goes;
  hand?: number;
  habits?: readonly Habit[];
  /** The most things a page has, and the fewest. */
  most?: number;
  least?: number;
  /** How often each kind comes up on pages, instead of as common as on real ones. */
  kinds?: readonly (readonly [Kind, number])[];
  /** How often something starts a part of its own, and how often a kind is swapped for another. */
  parts?: number;
  swaps?: number;
};

export function inventedPage(seed: string, person: Person = {}): Shown {
  const next = chance(seed);
  const life = person.life ?? (LIVES[Math.floor(next() * LIVES.length)] as Goes);
  const byHand = person.hand ?? 0.3 + next() * 0.6;
  const by = (): By => (next() < byHand ? 'hand' : 'other');
  const least = person.least ?? 4;
  const many = least + Math.floor(next() * ((person.most ?? 18) - least + 1));
  const bands: Way[] = [];
  const things: DigestThing[] = [];
  let lies: By = 'other';
  for (let i = 0; i < many; i += 1) {
    const isNew = i === 0 || next() < (person.parts ?? 0.55);
    if (isNew) {
      bands.push(from(LIE, next));
      lies = by();
    }
    const isList = next() < 0.2;
    const put = by();
    const thing: DigestThing = {
      is: isList ? from(HOLD, next) : from(person.kinds ?? KINDS, next),
      band: bands.length - 1,
      far: !isList && next() < 0.1 ? 1 : 0,
      in: put === 'hand' || lies === 'hand' ? 'hand' : 'other',
      ...(isNew ? {} : { next: by() }),
      ...(isList ? { list: from(LISTS, next), pour: by() } : {}),
    };
    // Somebody changed what it is, by whichever hand: a kind it wasn't before.
    if (person.swaps && !isList && next() < person.swaps) {
      const was = from(person.kinds ?? KINDS, next);
      if (was !== thing.is) Object.assign(thing, { was, swap: by() });
    }
    things.push(thing);
  }
  const page: Shown = {
    v: 1,
    life: [life],
    ...measures(next),
    bands,
    opens: by(),
    things,
  };
  for (const habit of person.habits ?? []) {
    const isTheirs = !habit.lives || habit.lives.includes(life);
    if (next() < habit.share && isTheirs) follow(page, habit);
  }
  return page;
}

const measures = (next: Next) => {
  const one = () => Math.round(next() * 10) * 10;
  return { loud: one(), full: one(), dark: one(), warm: one(), straight: one() };
};

const wordOf = (thing: DigestThing): Word => thing.list ?? thing.is;

/** Does on a page what a habit says, when the page has what it takes. */
function follow(page: Shown, { way: [verb, a, b], by = 'hand' }: Habit): void {
  const { things, bands } = page;
  const at = things.findIndex((thing) => wordOf(thing) === a);
  const one = things[at];
  if (!one) return;
  if (verb === 'band') {
    bands[one.band] = b as Way;
    for (const thing of things) if (thing.band === one.band) thing.in = by;
  } else if (verb === 'pour') {
    Object.assign(one, { is: b, pour: by });
  } else if (verb === 'first') {
    things.splice(at, 1);
    delete one.next;
    for (const thing of things) thing.band += 1;
    bands.unshift('one');
    things.unshift(Object.assign(one, { band: 0, in: by }));
    page.opens = by;
  } else if (verb === 'swap') {
    Object.assign(one, { is: b, was: a, swap: by });
  } else {
    const other = things.findIndex((thing) => wordOf(thing) === b);
    const [two] = other < 0 ? [] : things.splice(other, 1);
    if (!two) return;
    const place = things.indexOf(one) + 1;
    things.splice(place, 0, Object.assign(two, { band: one.band, next: by, in: by }));
    const after = things[other];
    // Whoever stood behind the one that went is now the first in its part, or has a new neighbour.
    if (after && other > 0 && things[other - 1]?.band !== after.band) delete after.next;
  }
  // The first in each part has nothing before it.
  things.forEach((thing, i) => {
    if (i === 0 || things[i - 1]?.band !== thing.band) delete thing.next;
    else thing.next ??= 'other';
  });
}

/**
 * A page of ten things, each in a part of its own, on which nobody did anything but what the way says. So
 * whatever is learnt from such pages is that way.
 */
export function pageWith(way: Habit['way'] | null, by: By = 'hand', life: Goes = 'music'): Shown {
  const kinds: Kind[] = ['words', 'picture', 'map', 'link', 'sign or title', 'player', 'object'];
  const things = [
    ...kinds.map((is) => ({ is })),
    { is: 'list' as const, list: 'dated' as const, pour: 'other' as const },
    { is: 'list' as const, list: 'noted' as const, pour: 'other' as const },
    { is: 'paper' as const },
  ].map((thing, band): DigestThing => ({ ...thing, band, far: 0, in: 'other' }));
  const page: Shown = {
    v: 1,
    life: [life],
    ...{ loud: 50, full: 60, dark: 10, warm: 50, straight: 80 },
    bands: things.map(() => 'one'),
    opens: 'other',
    things,
  };
  if (way) follow(page, { way, by, share: 1 });
  return page;
}

/** These pages as the store hands them out: each somebody else's, come over so many days. */
export function reads(pages: readonly Shown[], days = pages.length): Read[] {
  return pages.map((digest, i) => ({
    voice: i + 1,
    crowd: i + 1,
    kind: 'page',
    came: dayOf(i % days),
    digest,
    before: null,
  }));
}

export const dayOf = (i: number): string =>
  new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);

/** So many people, each with one page, who came over forty days. */
export function people(many: number, seed: string, person: Person = {}): Read[] {
  const pages = Array.from({ length: many }, (_, i) => inventedPage(`${seed} ${i}`, person));
  return reads(pages).map((read, i) => ({ ...read, came: dayOf(Math.floor((i * 40) / many)) }));
}

/** The page as its owner's next change found it, for what was taken off again. */
export function changed(read: Read, now: Shown): Read {
  return { ...read, digest: now, before: read.digest };
}
