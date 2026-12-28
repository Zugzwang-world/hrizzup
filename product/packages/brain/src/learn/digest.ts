import { isFar, toldLife } from '../card.ts';
import type { BandLike, Json, ListLike, Op, PageLike, ShelfLike, ThingLike, Way } from '../page.ts';
import { cardOfPage, cardOfThing, holdsList, listedOf, poursIn, textsIn } from '../see.ts';
import type { Goes, Kind, Listed } from '../words.ts';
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

/** Who did something, and when: later beats earlier, and what no step tells was somebody else's. */
type Mark = { at: number; by: By };
const NOBODY: Mark = { at: -1, by: 'other' };
const later = (a: Mark, b: Mark): Mark => (b.at > a.at ? b : a);

type ThingStory = {
  band?: unknown;
  is?: string;
  put: Mark;
  placed: Mark;
  made: Mark;
  poured: Mark;
  was?: Kind;
  swap?: By;
};
type BandStory = { way?: unknown; given: Mark; placed: Mark };

type Any = Readonly<Record<string, unknown>>;
const isObject = (value: unknown): value is Any =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const objects = (value: unknown): Any[] => (Array.isArray(value) ? value.filter(isObject) : []);
const partsOf = (path: string): string[] =>
  path.split('/').map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'));

/** What a page's steps tell about who did what. */
class Story {
  readonly things = new Map<string, ThingStory>();
  readonly bands = new Map<string, BandStory>();
  /** Everything a hand touched: things by id, lines of lists by id, facts by name. */
  readonly touched = new Set<string>();
  private readonly kindOf: (is: string) => Kind;

  constructor(kindOf: (is: string) => Kind) {
    this.kindOf = kindOf;
  }

  tell(op: Op, mark: Mark): void {
    const parts = partsOf('at' in op ? op.at : op.in);
    const [list = '', id, field] = parts;
    if (mark.by === 'hand') for (const what of touchedBy(op, parts)) this.touched.add(what);
    if (id === undefined) {
      if (op.do === 'set') this.whole(list, op.to, mark.at);
      else if (op.do === 'add' && list === 'things') this.arrives(op.one, mark);
      else if (op.do === 'add' && list === 'bands') {
        this.bands.set(op.one.id, { way: op.one.way, given: mark, placed: mark });
      } else if (op.do === 'move' && list === 'things') this.thing(op.id).placed = mark;
      else if (op.do === 'move' && list === 'bands') this.band(op.id).placed = mark;
      return;
    }
    if (op.do !== 'set') return;
    if (list === 'bands') {
      const band = this.band(id);
      const { way, room }: Any =
        field === undefined ? (isObject(op.to) ? op.to : {}) : { [field]: op.to };
      if (way !== undefined && way !== band.way) Object.assign(band, { way, given: mark });
      if (room !== undefined) band.placed = mark;
    } else if (list === 'things') {
      if (field === undefined) this.becomes(id, op.to, mark);
      else if (parts.length === 3) this.becomes(id, { [field]: op.to }, mark);
      else if (field === 'fill' && holdsPour(op.to)) this.thing(id).poured = mark;
    }
  }

  private thing(id: string): ThingStory {
    const known = this.things.get(id);
    if (known) return known;
    const made: ThingStory = { put: NOBODY, placed: NOBODY, made: NOBODY, poured: NOBODY };
    this.things.set(id, made);
    return made;
  }

  private band(id: string): BandStory {
    const known = this.bands.get(id);
    if (known) return known;
    const made: BandStory = { given: NOBODY, placed: NOBODY };
    this.bands.set(id, made);
    return made;
  }

  private arrives(one: Any, mark: Mark): void {
    if (typeof one.id !== 'string') return;
    const is = typeof one.is === 'string' ? { is: one.is } : {};
    const all = { put: mark, placed: mark, made: mark, poured: mark };
    this.things.set(one.id, { band: one.band, ...is, ...all });
  }

  /** Some of a thing's fields are set. One that stays as it was tells nothing. */
  private becomes(id: string, to: unknown, mark: Mark): void {
    if (!isObject(to)) return;
    const thing = this.thing(id);
    if (to.band !== undefined && to.band !== thing.band) {
      thing.band = to.band;
      thing.put = mark;
      thing.placed = mark;
    }
    if (typeof to.is === 'string' && to.is !== thing.is) {
      const was = thing.is === undefined ? undefined : this.kindOf(thing.is);
      thing.is = to.is;
      if (was !== this.kindOf(to.is)) {
        thing.made = mark;
        if (was) Object.assign(thing, { was, swap: mark.by });
      }
    }
    if (holdsPour(to.fill)) thing.poured = mark;
  }

  /**
   * A whole list at once is a page chosen, copied or brought back from before, whoever pressed the button:
   * nobody put one thing beside another. What stands where it stood keeps its story.
   */
  private whole(list: string, to: unknown, at: number): void {
    const mark: Mark = { at, by: 'other' };
    if (list === 'things') {
      for (const one of objects(to)) {
        if (typeof one.id !== 'string') continue;
        if (!this.things.has(one.id)) this.arrives(one, mark);
        else this.becomes(one.id, { band: one.band, is: one.is }, mark);
        this.thing(one.id).placed = mark;
      }
    } else if (list === 'bands') {
      for (const one of objects(to)) {
        if (typeof one.id !== 'string') continue;
        const band = this.band(one.id);
        if (one.way !== band.way) Object.assign(band, { way: one.way, given: mark });
        band.placed = mark;
      }
    }
  }
}

const idsOf = (list: unknown): string[] =>
  objects(list).flatMap(({ id }) => (typeof id === 'string' ? [id] : []));

/** What one change is about, as `own` counts it: a thing, a line of a list or a fact. */
function touchedBy(op: Op, [list, id, field, line]: readonly string[]): string[] {
  const to = op.do === 'set' ? op.to : undefined;
  const one = op.do === 'add' ? op.one : undefined;
  const target = one?.id ?? (op.do === 'move' || op.do === 'drop' ? op.id : undefined);
  const named = target === undefined ? [] : [target];
  if (list === 'things') return id === undefined ? named : [id];
  if (list === 'facts') return id === undefined ? [] : [`facts/${id}`];
  if (list !== 'lists') return [];
  if (line !== undefined) return [line];
  if (field === 'items') return [...named, ...idsOf(to)];
  return idsOf(id === undefined ? one?.items : isObject(to) ? to.items : undefined);
}

function holdsPour(value: unknown): boolean {
  return poursIn(value as Json | undefined).length > 0;
}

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

/** Every id inside a value: which lines of a list are still written in what a thing shows. */
function idsInside(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const one of value) idsInside(one, found);
  else if (isObject(value)) {
    if (typeof value.id === 'string') found.add(value.id);
    for (const one of Object.values(value)) idsInside(one, found);
  }
  return found;
}

/** `page` as its main link shows it, so what that link hides can't be in here either. */
export function digest(
  page: PageLike,
  how: {
    /**
     * The page as it is kept. A link writes most lists into the things that show them, so only here does it
     * still say which list a thing is filled from. Nothing else is read from it.
     */
    whole: PageLike;
    /** Oldest first. */
    steps: readonly StepLike[];
    /** The first step of whoever owns the page now: 0, or the one after it changed hands. */
    mine: number;
    shelf: ShelfLike;
    /** The things of a remix, when only those are offered. */
    only?: readonly string[];
  },
): Digest {
  const { whole, shelf, only, mine } = how;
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
    const mark = { at, by: byOf(step, mine) };
    for (const op of step.ops) story.tell(op, mark);
  }

  const seen = page.things.filter((thing) => !thing.hidden);
  const cards = new Map(seen.map((thing) => [thing.id, cardOfThing(thing, shelf)]));
  const card = cardOfPage({ ...page, facts: {} }, seen, cards, namesOn(page, seen));
  const parts = partsIn(page, only);
  // A step speaks only for what the page still shows of it.
  const placed = (thing: ThingLike): Mark => {
    const told = story.things.get(thing.id);
    return told && (told.band === undefined || told.band === thing.band) ? told.placed : NOBODY;
  };
  const kept = new Map(whole.things.map((thing) => [thing.id, thing]));
  /** The list a thing shows, with the lines it shows of it and no others. */
  const listIn = (thing: ThingLike): ListLike | undefined => {
    const known = kept.get(thing.id);
    const list = holdsList(thing, page) ?? (known && holdsList(known, whole));
    if (!list || page.lists.includes(list)) return list;
    const inside = idsInside(thing.fill);
    const items = list.items.filter((item) => inside.has(item.id));
    return items.length > 0 ? { ...list, items } : undefined;
  };
  const lists = new Map(parts.flatMap(([, held]) => held).map((thing) => [thing, listIn(thing)]));
  const things = parts.flatMap(([band, held], at): DigestThing[] => {
    const lies = story.bands.get(band.id);
    const given = lies && lies.way === band.way ? lies.given : NOBODY;
    // In a remix, what stood between two things may have stayed behind: then nobody made them neighbours.
    const all = only ? page.things.filter((one) => one.band === band.id && !one.hidden) : held;
    return held.map((thing): DigestThing => {
      const told = story.things.get(thing.id);
      const put = told && told.band === thing.band ? told.put : NOBODY;
      const isTold = told?.is === thing.is;
      const { kind = 'object', goes = [] } = cards.get(thing.id) ?? {};
      const before = all[all.indexOf(thing) - 1];
      const list = lists.get(thing);
      const pour = told ? later(told.poured, isTold ? told.made : NOBODY) : NOBODY;
      return {
        is: kind,
        band: at,
        far: isFar(goes, card.goes) ? 1 : 0,
        in: later(put, given).by,
        ...(before && held.includes(before)
          ? { next: later(placed(thing), placed(before)).by }
          : {}),
        ...(list ? { list: listedOf(list), pour: pour.by } : {}),
        ...(isTold && told.was && told.swap && told.was !== kind
          ? { was: told.was, swap: told.swap }
          : {}),
      };
    });
  });
  const [[top, [first] = []] = []] = parts;
  const opened =
    top && first && !only
      ? later(placed(first), story.bands.get(top.id)?.placed ?? NOBODY)
      : NOBODY;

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
    life: toldLife(card.goes).slice(0, 3),
    loud: inTens(card.loud),
    full: inTens(card.full),
    dark: inTens(card.dark),
    warm: inTens(card.warm),
    straight: inTens(card.straight),
    own: Math.min(MOST.number, theirs.filter((id) => story.touched.has(id)).length),
    minutes: minutesOf(how.steps, mine),
    bands: parts.map(([band]) => band.way),
    opens: opened.by,
    things: things.slice(0, MOST.things),
  };
}
