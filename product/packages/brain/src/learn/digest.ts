import { isFar, UNTOLD } from '../card.ts';
import type { BandLike, ListLike, Op, PageLike, ShelfLike, ThingLike, Way } from '../page.ts';
import { cardOfPage, cardOfThing, holdsList, listedOf, textsIn } from '../see.ts';
import type { Goes, Kind, Listed } from '../words.ts';
import { later, NOBODY, Story } from './story.ts';
import type { BY } from './words.ts';

/**
 * The gate's one way in: a page becomes a few fixed words and small numbers, and nothing else of it goes
 * on (CHARTER.md, 2.1 to 2.3). It says what stands on the page and who put it there: the owner by hand,
 * our idea, or neither. No name, no text, no id, no address, not even which element it is.
 */
export type By = (typeof BY)[number];

/** One change of the page, as the builder keeps it: `by.name` is `idea` for what our ideas did. */
export type StepLike = {
  n: number;
  by: { who: 'hand' | 'code' | 'ai'; name?: string };
  ops: readonly Op[];
  /** The step this one takes back. */
  undoes?: number;
  at: string;
};

export type DigestThing = {
  is: Kind;
  band: number;
  far: 0 | 1;
  /** Who put it into this part of the page, or gave the part its way: whoever came later. */
  in: By;
  /** Who made it the neighbour of the thing before it. Left out for the first in its part. */
  next?: By;
  list?: Listed;
  /** Who poured the list in, or made the thing what it is now: whoever came later. */
  pour?: By;
  /** What it was before somebody made another kind of thing of it, and who did. */
  was?: Kind;
  swap?: By;
};

export type Digest = {
  v: 1;
  life: Goes[];
  /** 0 to 100, in tens. */
  loud: number;
  full: number;
  dark: number;
  warm: number;
  straight: number;
  /** For the gate alone, which throws them away: how much was done by hand, and in how many minutes. */
  own: number;
  minutes: number;
  bands: Way[];
  /** Who put first what the page opens with. */
  opens: By;
  things: DigestThing[];
};

const MOST = { bands: 40, things: 120, number: 999 } as const;

/** The steps that stand: one that was taken back never happened, nor did what took it back. */
function standing(steps: readonly StepLike[]): StepLike[] {
  const off = new Set<number>();
  const out: StepLike[] = [];
  for (const step of steps.toReversed()) {
    if (off.has(step.n)) continue;
    if (step.undoes === undefined) out.push(step);
    else off.add(step.undoes);
  }
  return out.reverse();
}

function byOf({ n, by }: StepLike, mine: number): By {
  if (n < mine) return 'other';
  if (by.who === 'hand') return 'hand';
  return by.who === 'code' && by.name === 'idea' ? 'idea' : 'other';
}

/** Whole minutes between the owner's first change and their last. */
function minutesOf(steps: readonly StepLike[], mine: number): number {
  const theirs = steps.filter(({ n }) => n >= mine);
  const times = [theirs[0], theirs.at(-1)].map((step) => Date.parse(step?.at ?? ''));
  const minutes = Math.floor(((times[1] ?? 0) - (times[0] ?? 0)) / 60_000);
  return Number.isFinite(minutes) ? Math.max(0, Math.min(MOST.number, minutes)) : 0;
}

/** Longer texts are for reading: in a whole paragraph an everyday word says nothing about the page. */
const SHORT = 80;

/**
 * The short texts a visitor reads: titles, the lines of lists, what a link says. They tell what a page is
 * about here, and not what its owner told us they love, which stands nowhere on it (CHARTER.md, 2.7).
 */
function namesOn({ bands, lists }: PageLike, things: readonly ThingLike[]): string[] {
  const texts = [
    ...bands.map((band) => band.title ?? ''),
    ...lists.flatMap((list) => list.items.map((item) => item.name)),
    ...things.flatMap((thing) => textsIn(thing.fill)),
  ];
  return texts.filter((text) => text.length <= SHORT && !/^[a-z]+:/i.test(text));
}

const inTens = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value / 10) * 10)) : 50;

/** The parts of the page that hold something, the front page first, each with what stands in it. */
function partsIn(page: PageLike, only: readonly string[] | undefined): [BandLike, ThingLike[]][] {
  const kept = only && new Set(only);
  const inBand = new Map<string, ThingLike[]>();
  for (const thing of page.things) {
    if (thing.hidden || (kept && !kept.has(thing.id))) continue;
    const held = inBand.get(thing.band);
    if (held) held.push(thing);
    else inBand.set(thing.band, [thing]);
  }
  const rooms = ['', ...page.rooms.map((room) => room.id)];
  return rooms
    .flatMap((room) => page.bands.filter((band) => band.room === room && !band.hidden))
    .flatMap((band): [BandLike, ThingLike[]][] => {
      const things = inBand.get(band.id);
      return things ? [[band, things]] : [];
    })
    .slice(0, MOST.bands);
}

/** `page` as its main link shows it, so what that link hides can't be in here either. */
export function digest(
  page: PageLike,
  how: {
    /**
     * The page as it is kept. A link writes every list into the things that show it, so only here does it
     * still say which list a thing is filled from. Nothing else is read from it.
     */
    whole: PageLike;
    /**
     * The keys that link has switched off (`showsOf` of the page package), so a line somebody keeps back
     * tells nothing here either: `l_…/i_…`, `t_…/i_…`, `prices`.
     */
    off: readonly string[];
    /** Oldest first. */
    steps: readonly StepLike[];
    /** The first step of whoever owns the page now: 0, or the one after it changed hands. */
    mine: number;
    /** Asked by name and version only. */
    shelf: Pick<ShelfLike, 'get'>;
    /** The things of a remix, when only those are offered. */
    only?: readonly string[];
  },
): Digest {
  const { whole, only, mine } = how;
  const shelf: ShelfLike = { cards: [], get: (is, ver) => how.shelf.get(is, ver) };
  const off = new Set(how.off);
  const kinds = new Map<string, Kind>();
  const kindOf = (is: string): Kind => {
    const known = kinds.get(is);
    if (known) return known;
    const { kind } = cardOfThing({ id: '', band: '', is, ver: 1, fill: {}, look: {} }, shelf);
    kinds.set(is, kind);
    return kind;
  };
  const story = new Story(kindOf);
  for (const [at, step] of standing(how.steps).entries()) {
    story.step(step.ops, byOf(step, mine), at);
  }

  const seen = page.things.filter((thing) => !thing.hidden);
  const cards = new Map(seen.map((thing) => [thing.id, cardOfThing(thing, shelf)]));
  const card = cardOfPage({ ...page, facts: {} }, seen, cards, namesOn(page, seen), UNTOLD);
  const parts = partsIn(page, only);
  const kept = new Map(whole.things.map((thing) => [thing.id, thing]));
  /** The list a thing shows, with the lines it shows of it and no others. */
  const listIn = (thing: ThingLike): ListLike | undefined => {
    const known = kept.get(thing.id);
    const list = holdsList(thing, page) ?? (known && holdsList(known, whole));
    if (!list || off.size === 0) return list;
    const items = list.items
      .filter(({ id }) => !off.has(`${list.id}/${id}`) && !off.has(`${thing.id}/${id}`))
      .map(({ price, ...item }) => (price && !off.has('prices') ? { ...item, price } : item));
    return items.length > 0 ? { ...list, items } : undefined;
  };
  const lists = new Map(parts.flatMap(([, held]) => held).map((thing) => [thing, listIn(thing)]));
  const things = parts.flatMap(([band, held], at): DigestThing[] => {
    const lies = story.band(band.id);
    const given = lies && lies.way === band.way ? lies.given : NOBODY;
    // In a remix, what stood between two things may have stayed behind: then nobody made them neighbours.
    const all = only ? page.things.filter((one) => one.band === band.id && !one.hidden) : held;
    return held.map((thing): DigestThing => {
      const told = story.things.get(thing.id);
      const isHere = told?.band === thing.band;
      const put = told && isHere ? told.put : NOBODY;
      const isTold = told?.is === thing.is;
      const { kind = 'object', goes = [] } = cards.get(thing.id) ?? {};
      const before = all[all.indexOf(thing) - 1];
      const list = lists.get(thing);
      const pour = told ? later(told.poured, isTold ? told.made : NOBODY) : NOBODY;
      // The things of a loose sheet aren't neighbours, whatever order they are kept in. In any other part a
      // pair is the work of whoever last changed who stands before the thing; when the steps don't know
      // the one that stands before it now, the pair is nobody's.
      const isNext = before && held.includes(before) && band.way !== 'free';
      const pair = told && isHere && told.prev === before?.id ? told.pair : NOBODY;
      return {
        is: kind,
        band: at,
        far: isFar(goes, card.goes) ? 1 : 0,
        in: later(put, given).by,
        ...(isNext ? { next: pair.by } : {}),
        ...(list ? { list: listedOf(list), pour: pour.by } : {}),
        ...(isTold && told.was && told.swap && told.was !== kind
          ? { was: told.was, swap: told.swap }
          : {}),
      };
    });
  });
  const [[top, [first] = []] = []] = parts;
  const opens = top && first && !only && story.opener.id === first.id ? story.opener.mark : NOBODY;

  const lines = [...page.lists, ...lists.values()].flatMap(
    (list) => list?.items.map((item) => item.id) ?? [],
  );
  const facts = Object.entries(page.facts).filter(([, value]) => value !== undefined);
  const theirs = [
    ...parts.flatMap(([, held]) => held.map((thing) => thing.id)),
    ...(only ? [] : [...new Set(lines), ...facts.map(([name]) => `facts/${name}`)]),
  ];
  return {
    v: 1,
    life: card.goes.slice(0, 3),
    loud: inTens(card.loud),
    full: inTens(card.full),
    dark: inTens(card.dark),
    warm: inTens(card.warm),
    straight: inTens(card.straight),
    own: Math.min(MOST.number, theirs.filter((id) => story.touched.has(id)).length),
    minutes: minutesOf(how.steps, mine),
    bands: parts.map(([band]) => band.way),
    opens: opens.by,
    things: things.slice(0, MOST.things),
  };
}
