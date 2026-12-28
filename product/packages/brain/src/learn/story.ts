import type { Json, Op } from '../page.ts';
import { poursIn } from '../see.ts';
import type { Kind } from '../words.ts';
import type { By } from './digest.ts';

/**
 * What a page's steps tell about who did what (docs/brain/design.md, 2.2 and 2.3). The steps are carried out
 * again, one after the other, on a small copy of the page that knows only what the digest asks: which part
 * each thing stands in and how the part lies, which thing stands before which, what opens the page, what
 * kind of thing each is and which lists it shows. After each step the new state is held beside the old one:
 * whatever is new is that step's, whatever was so already keeps the mark it had. So a thing that only moved
 * with its neighbours keeps its story, and what a step took away belongs to whoever took it away.
 */

/** Who did something, and when: later beats earlier, and what no step tells was somebody else's. */
export type Mark = { at: number; by: By };
export const NOBODY: Mark = { at: -1, by: 'other' };
export const later = (a: Mark, b: Mark): Mark => (b.at > a.at ? b : a);

export type ThingStory = {
  readonly id: string;
  band: string;
  is: string | undefined;
  /** Who put it into this part of the page. */
  put: Mark;
  /** The thing before it in its part, as the steps left it, and who made them neighbours. */
  prev: string | undefined;
  pair: Mark;
  /** Who made it the kind of thing it is, and who poured the lists it shows. */
  made: Mark;
  poured: Mark;
  pours: readonly string[];
  was?: Kind;
  swap?: By;
};

export type BandStory = {
  readonly id: string;
  room: string;
  way: unknown;
  /** Who gave the part its way. */
  given: Mark;
  /** How many things stand in it. */
  size: number;
};

type Any = Readonly<Record<string, unknown>>;
const isObject = (value: unknown): value is Any =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const objects = (value: unknown): Any[] => (Array.isArray(value) ? value.filter(isObject) : []);
/** The first four parts of a path: how deep a change goes beyond that never matters here. */
const partsOf = (path: string): string[] =>
  path.includes('~')
    ? path.split('/', 4).map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'))
    : path.split('/', 4);
const isId = (value: unknown): value is string => typeof value === 'string' && value !== '';

/** The lists a thing's fill shows, each once. */
const poursOf = (fill: unknown): string[] => [
  ...new Set(poursIn(fill as Json | undefined).map((path) => path.split('/')[0] as string)),
];

/** A band that wasn't there before the step. */
const NEW = Symbol('new');

/** What stood before a step, for what the step touched. */
class Notes {
  readonly bands = new Map<ThingStory, string | typeof NEW>();
  readonly kinds = new Map<ThingStory, string | undefined>();
  readonly pours = new Map<ThingStory, readonly string[]>();
  /** The way each touched part lay before. */
  readonly ways = new Map<string, unknown>();
  readonly lost = new Map<string, BandStory>();
  /** Things whose neighbours may have changed. */
  readonly near = new Set<ThingStory>();
  /** Things the step itself brought or moved: what it was about. */
  readonly dragged = new Set<ThingStory>();
  /** Things that came with a `from`, as a remix does. */
  readonly remix = new Set<ThingStory>();
  isWhole = false;
  /** Whether the step touched how things stand: what a step about a thing's looks never does. */
  isStructural = false;
  /** What opens the page may have changed. */
  isOrder = false;

  isFresh(id: string): boolean {
    return this.ways.get(id) === NEW;
  }

  begin(isWhole: boolean): void {
    // Only a step that touched how things stand wrote anything down.
    if (this.isStructural) {
      this.bands.clear();
      this.kinds.clear();
      this.pours.clear();
      this.ways.clear();
      this.lost.clear();
      this.near.clear();
      this.dragged.clear();
      this.remix.clear();
    }
    this.isWhole = isWhole;
    this.isStructural = false;
    this.isOrder = false;
  }
}

export class Story {
  readonly things = new Map<string, ThingStory>();
  /** Everything a hand touched: things by id, lines of lists by id, facts by name. */
  readonly touched = new Set<string>();
  opener: { id: string | undefined; mark: Mark } = { id: undefined, mark: NOBODY };
  private readonly order: ThingStory[] = [];
  private readonly bands: BandStory[] = [];
  private readonly byId = new Map<string, BandStory>();
  private readonly kindOf: (is: string) => Kind;
  private readonly notes = new Notes();

  constructor(kindOf: (is: string) => Kind) {
    this.kindOf = kindOf;
  }

  band(id: string): BandStory | undefined {
    return this.byId.get(id);
  }

  /** One step, as `by` did it at `at`. A step that sets a whole list is a page chosen or brought back: nobody's. */
  step(ops: readonly Op[], by: By, at: number): void {
    const { notes } = this;
    const isWhole = ops.some((op) => op.do === 'set' && (op.at === 'things' || op.at === 'bands'));
    notes.begin(isWhole);
    for (const op of ops) {
      const path = 'at' in op ? op.at : op.in;
      if (typeof path !== 'string') continue;
      const parts = partsOf(path);
      if (by === 'hand') this.touch(op, parts, notes);
      if (parts[0] === 'things') this.onThings(op, parts, notes);
      else if (parts[0] === 'bands') this.onBands(op, parts, notes);
      else if (parts[0] === 'rooms') this.onRooms(op, parts, notes);
    }
    if (notes.isStructural) this.settle(notes, { at, by: isWhole ? 'other' : by });
  }

  /** What one change is about, as `own` counts it: a thing, a line of a list or a fact. */
  private touch(op: Op, [list, id, field, line]: readonly string[], notes: Notes): void {
    if (list === 'things') {
      if (id !== undefined) {
        // A thing put into a part that this very step made was only renumbered: the step was about another.
        const to = op.do === 'set' ? op.to : undefined;
        if (field !== 'band' || typeof to !== 'string' || !notes.isFresh(to)) this.touched.add(id);
      } else if (op.do === 'add') this.touched.add(op.one.id);
      else if (op.do === 'move' || op.do === 'drop') this.touched.add(op.id);
    } else if (list === 'facts') {
      if (id !== undefined) this.touched.add(`facts/${id}`);
    } else if (list === 'lists') this.touchList(op, id, field, line);
  }

  private touchList(op: Op, id?: string, field?: string, line?: string): void {
    const to = op.do === 'set' ? op.to : undefined;
    const one = op.do === 'add' ? op.one : undefined;
    const target = one?.id ?? (op.do === 'move' || op.do === 'drop' ? op.id : undefined);
    const idsOf = (value: unknown) => objects(value).flatMap((o) => (isId(o.id) ? [o.id] : []));
    const found =
      line !== undefined
        ? [line]
        : field === 'items'
          ? [...(target === undefined ? [] : [target]), ...idsOf(to)]
          : idsOf(id === undefined ? one?.items : isObject(to) ? to.items : undefined);
    for (const one of found) this.touched.add(one);
  }

  // ---- things

  private onThings(op: Op, parts: readonly string[], notes: Notes): void {
    const [, id, field] = parts;
    // Only these say anything about who stands where: not what is written in a thing, nor how it looks.
    if (parts.length < 3 || field === 'band' || field === 'is' || field === 'fill') {
      notes.isStructural = true;
    }
    if (op.do === 'add') this.addThing(op.one, op.after, notes);
    else if (op.do === 'drop') this.dropThing(op.id, notes);
    else if (op.do === 'move') this.moveThing(op.id, op.after, notes);
    else if (op.do === 'cut') {
      if (parts.length === 2 && id !== undefined) this.dropThing(id, notes);
    } else if (parts.length === 1) this.wholeThings(op.to, notes);
    else if (id !== undefined) {
      const thing = this.things.get(id);
      if (!thing) return;
      if (parts.length === 2) this.setThing(thing, op.to, notes);
      else if (field === 'band' && parts.length === 3 && typeof op.to === 'string')
        this.rehome(thing, op.to, notes);
      else if (field === 'is' && parts.length === 3 && typeof op.to === 'string')
        this.rekind(thing, op.to, notes);
      else if (field === 'fill') this.repour(thing, poursOf(op.to), parts.length === 3, notes);
    }
  }

  private arrive(one: Any, band: string, notes: Notes): ThingStory {
    const thing: ThingStory = {
      id: one.id as string,
      band,
      is: typeof one.is === 'string' ? one.is : undefined,
      put: NOBODY,
      prev: undefined,
      pair: NOBODY,
      made: NOBODY,
      poured: NOBODY,
      pours: poursOf(one.fill),
    };
    this.things.set(thing.id, thing);
    this.in(band, 1);
    notes.bands.set(thing, NEW);
    notes.kinds.set(thing, undefined);
    notes.near.add(thing);
    if (isObject(one.from)) notes.remix.add(thing);
    return thing;
  }

  private in(band: string, by: number): void {
    const found = this.byId.get(band);
    if (found) found.size += by;
  }

  private place(thing: ThingStory, after: string | null | undefined): void {
    const near = after ? this.things.get(after) : undefined;
    const found = near ? this.order.indexOf(near) : -1;
    this.order.splice(after === null ? 0 : found < 0 ? this.order.length : found + 1, 0, thing);
  }

  private nextOf(thing: ThingStory): ThingStory | undefined {
    const at = this.order.indexOf(thing);
    for (let i = at + 1; at >= 0 && i < this.order.length; i += 1) {
      const one = this.order[i] as ThingStory;
      if (one.band === thing.band) return one;
    }
    return undefined;
  }

  private prevOf(thing: ThingStory): ThingStory | undefined {
    for (let i = this.order.indexOf(thing) - 1; i >= 0; i -= 1) {
      const one = this.order[i] as ThingStory;
      if (one.band === thing.band) return one;
    }
    return undefined;
  }

  private addThing(one: Any, after: string | null | undefined, notes: Notes): void {
    if (!isId(one.id) || this.things.has(one.id)) return;
    if (!isId(one.band) || !this.byId.has(one.band)) return;
    const thing = this.arrive(one, one.band, notes);
    this.place(thing, after);
    notes.dragged.add(thing);
    notes.isOrder = true;
    const next = this.nextOf(thing);
    if (next) notes.near.add(next);
  }

  private dropThing(id: string, notes: Notes): void {
    const thing = this.things.get(id);
    if (!thing) return;
    const next = this.nextOf(thing);
    if (next) notes.near.add(next);
    this.order.splice(this.order.indexOf(thing), 1);
    this.things.delete(id);
    this.in(thing.band, -1);
    notes.isOrder = true;
  }

  private moveThing(id: string, after: string | null, notes: Notes): void {
    const thing = this.things.get(id);
    if (!thing || after === id) return;
    if (after !== null && !this.things.has(after)) return;
    const was = this.nextOf(thing);
    if (was) notes.near.add(was);
    this.order.splice(this.order.indexOf(thing), 1);
    this.place(thing, after);
    notes.near.add(thing);
    const next = this.nextOf(thing);
    if (next) notes.near.add(next);
    notes.dragged.add(thing);
    notes.isOrder = true;
  }

  private rehome(thing: ThingStory, band: string, notes: Notes): void {
    if (!this.byId.has(band) || thing.band === band) return;
    const was = this.nextOf(thing);
    if (was) notes.near.add(was);
    if (!notes.bands.has(thing)) notes.bands.set(thing, thing.band);
    this.in(thing.band, -1);
    thing.band = band;
    this.in(band, 1);
    notes.near.add(thing);
    const next = this.nextOf(thing);
    if (next) notes.near.add(next);
    notes.isOrder = true;
  }

  private rekind(thing: ThingStory, is: string, notes: Notes): void {
    if (thing.is === is) return;
    if (!notes.kinds.has(thing)) notes.kinds.set(thing, thing.is);
    thing.is = is;
  }

  /** The lists a thing shows now: replaced as a whole, or one more place in it written. */
  private repour(thing: ThingStory, now: readonly string[], isWhole: boolean, notes: Notes): void {
    if (!notes.pours.has(thing)) notes.pours.set(thing, thing.pours);
    thing.pours = isWhole ? now : [...new Set([...thing.pours, ...now])];
  }

  private setThing(thing: ThingStory, to: unknown, notes: Notes): void {
    if (!isObject(to) || to.id !== thing.id || !isId(to.band) || !this.byId.has(to.band)) return;
    this.rehome(thing, to.band, notes);
    if (typeof to.is === 'string') this.rekind(thing, to.is, notes);
    this.repour(thing, poursOf(to.fill), true, notes);
  }

  /** A whole list of things: only when every one has a part to stand in, as the page itself insists. */
  private wholeThings(to: unknown, notes: Notes): void {
    const all = objects(to);
    const ids = new Set(all.map((one) => one.id));
    const isWhole =
      Array.isArray(to) &&
      all.length === to.length &&
      ids.size === all.length &&
      all.every((one) => isId(one.id) && isId(one.band) && this.byId.has(one.band));
    if (!isWhole) return;
    const old = new Map(this.things);
    this.order.length = 0;
    this.things.clear();
    for (const band of this.bands) band.size = 0;
    for (const one of all) {
      const known = old.get(one.id as string);
      if (!known) {
        this.order.push(this.arrive(one, one.band as string, notes));
        continue;
      }
      // The parts were counted anew; the whole step looks at every neighbour afterwards.
      this.things.set(known.id, known);
      this.in(known.band, 1);
      this.rehome(known, one.band as string, notes);
      if (typeof one.is === 'string') this.rekind(known, one.is, notes);
      this.repour(known, poursOf(one.fill), true, notes);
      this.order.push(known);
    }
    notes.isOrder = true;
  }

  // ---- parts

  private onBands(op: Op, parts: readonly string[], notes: Notes): void {
    const [, id, field] = parts;
    if (parts.length < 3 || field === 'way' || field === 'room') notes.isStructural = true;
    if (op.do === 'add') this.addBand(op.one, op.after, notes);
    else if (op.do === 'drop') this.dropBand(op.id, notes);
    else if (op.do === 'move') this.moveBand(op.id, op.after, notes);
    else if (op.do === 'cut') {
      if (parts.length === 2 && id !== undefined) this.dropBand(id, notes);
    } else if (parts.length === 1) this.wholeBands(op.to, notes);
    else if (id !== undefined) {
      const band = this.byId.get(id);
      if (!band) return;
      if (parts.length === 2) this.setBand(band, op.to, notes);
      else if (field === 'way' && parts.length === 3) this.reway(band, op.to, notes);
      else if (field === 'room' && parts.length === 3 && typeof op.to === 'string') {
        band.room = op.to;
        notes.isOrder = true;
      }
    }
  }

  private reway(band: BandStory, way: unknown, notes: Notes): void {
    if (band.way === way) return;
    if (!notes.ways.has(band.id)) notes.ways.set(band.id, band.way);
    band.way = way;
  }

  private addBand(one: Any, after: string | null | undefined, notes: Notes): void {
    if (!isId(one.id) || this.byId.has(one.id)) return;
    const band: BandStory = {
      id: one.id,
      room: typeof one.room === 'string' ? one.room : '',
      way: one.way,
      given: NOBODY,
      size: 0,
    };
    const found = after ? this.bands.findIndex((other) => other.id === after) : -1;
    this.bands.splice(after === null ? 0 : found < 0 ? this.bands.length : found + 1, 0, band);
    this.byId.set(band.id, band);
    notes.ways.set(band.id, NEW);
    notes.isOrder = true;
  }

  private dropBand(id: string, notes: Notes): void {
    const band = this.byId.get(id);
    if (!band) return;
    for (const thing of this.order.filter((one) => one.band === id))
      this.dropThing(thing.id, notes);
    if (!notes.ways.has(id)) notes.ways.set(id, band.way);
    notes.lost.set(id, band);
    this.bands.splice(this.bands.indexOf(band), 1);
    this.byId.delete(id);
    notes.isOrder = true;
  }

  private moveBand(id: string, after: string | null, notes: Notes): void {
    const band = this.byId.get(id);
    if (!band || after === id || (after !== null && !this.byId.has(after))) return;
    this.bands.splice(this.bands.indexOf(band), 1);
    const found = this.bands.findIndex((other) => other.id === after);
    this.bands.splice(after === null ? 0 : found + 1, 0, band);
    notes.isOrder = true;
  }

  private setBand(band: BandStory, to: unknown, notes: Notes): void {
    if (!isObject(to) || to.id !== band.id) return;
    this.reway(band, to.way, notes);
    if (typeof to.room === 'string') band.room = to.room;
    notes.isOrder = true;
  }

  /** A whole list of parts: only when no thing is left without one. */
  private wholeBands(to: unknown, notes: Notes): void {
    const all = objects(to);
    const ids = new Set(all.map((one) => one.id));
    const isWhole =
      Array.isArray(to) &&
      all.length === to.length &&
      ids.size === all.length &&
      all.every((one) => isId(one.id)) &&
      this.order.every((thing) => ids.has(thing.band));
    if (!isWhole) return;
    const old = new Map(this.byId);
    this.bands.length = 0;
    this.byId.clear();
    for (const one of all) {
      const id = one.id as string;
      const band = old.get(id) ?? { id, room: '', way: undefined, given: NOBODY, size: 0 };
      if (!old.has(id)) notes.ways.set(id, NEW);
      this.reway(band, one.way, notes);
      band.room = typeof one.room === 'string' ? one.room : '';
      this.bands.push(band);
      this.byId.set(id, band);
    }
    for (const [id, band] of old) {
      if (this.byId.has(id)) continue;
      notes.ways.set(id, band.way);
      notes.lost.set(id, band);
    }
    notes.isOrder = true;
  }

  private onRooms(op: Op, parts: readonly string[], notes: Notes): void {
    const [, id] = parts;
    notes.isStructural = true;
    const room = op.do === 'drop' ? op.id : op.do === 'cut' && parts.length === 2 ? id : undefined;
    if (room === undefined || room === '') return;
    for (const band of this.bands.filter((one) => one.room === room)) this.dropBand(band.id, notes);
  }

  // ---- what the step changed

  /** Holds the page as the step left it beside the page as it was, and writes the step on whatever is new. */
  private settle(notes: Notes, mark: Mark): void {
    if (notes.bands.size > 0 || notes.ways.size > 0) this.settleParts(notes, mark);
    for (const [thing, was] of notes.kinds) {
      if (this.things.get(thing.id) !== thing || was === thing.is || thing.is === undefined)
        continue;
      const before = was === undefined ? undefined : this.kindOf(was);
      if (before === this.kindOf(thing.is)) continue;
      thing.made = mark;
      if (before) Object.assign(thing, { was: before, swap: mark.by });
    }
    // A list poured in counts only when it is another one than the thing showed before.
    for (const [thing, was] of notes.pours) {
      const isThere = this.things.get(thing.id) === thing;
      if (isThere && thing.pours.some((list) => !was.includes(list))) thing.poured = mark;
    }
    this.meet(notes, mark);
    if (notes.isOrder) {
      const first = this.first();
      if (first?.id !== this.opener.id) this.opener = { id: first?.id, mark };
    }
  }

  /** Who put each thing into its part, and who gave each part its way. */
  private settleParts(notes: Notes, mark: Mark): void {
    const maker: Mark = { at: mark.at, by: 'other' };
    const isThere = (thing: ThingStory) => this.things.get(thing.id) === thing;
    // A remix of several things comes with its own arrangement: the one who put it down didn't make that.
    const makers = (band: string): number =>
      [...notes.remix].filter((one) => isThere(one) && one.band === band).length;
    const isMakers = (band: string) =>
      notes.remix.size >= 2 && notes.isFresh(band) && makers(band) >= 2;
    const dragged = new Set([...notes.dragged].filter(isThere).map((thing) => thing.band));

    // A part that was split off another, with nobody brought into it, only has what stood in it before.
    const wayBefore = (id: string): unknown => notes.ways.get(id) ?? this.byId.get(id)?.way;
    const inherits = new Map<string, Mark>();
    for (const [thing, was] of notes.bands) {
      if (!isThere(thing) || was === NEW) continue;
      if (was === thing.band) continue;
      const isCarried =
        !notes.dragged.has(thing) &&
        notes.isFresh(thing.band) &&
        !dragged.has(thing.band) &&
        wayBefore(was) === this.byId.get(thing.band)?.way;
      if (!isCarried) thing.put = mark;
      else if (!inherits.has(thing.band)) {
        const old = this.byId.get(was) ?? notes.lost.get(was);
        if (old) inherits.set(thing.band, old.given);
      }
    }
    for (const [thing, was] of notes.bands) {
      if (!isThere(thing) || was !== NEW) continue;
      thing.put = notes.remix.has(thing) && isMakers(thing.band) ? maker : mark;
      thing.made = mark;
      thing.poured = mark;
    }
    for (const [id, was] of notes.ways) {
      const band = this.byId.get(id);
      if (!band || (was !== NEW && was === band.way)) continue;
      if (isMakers(id)) band.given = maker;
      else band.given = (was === NEW ? inherits.get(id) : undefined) ?? mark;
    }
  }

  /** Who stands before each thing now; new neighbours are the step's, or the remix's own. */
  private meet(notes: Notes, mark: Mark): void {
    const together = notes.remix.size >= 2;
    const maker: Mark = { at: mark.at, by: 'other' };
    const before = new Map<ThingStory, ThingStory | undefined>();
    if (notes.isWhole) {
      const seen = new Map<string, ThingStory>();
      for (const thing of this.order) {
        before.set(thing, seen.get(thing.band));
        seen.set(thing.band, thing);
      }
    }
    for (const thing of notes.isWhole ? this.order : notes.near) {
      if (this.things.get(thing.id) !== thing) continue;
      const prev = notes.isWhole ? before.get(thing) : this.prevOf(thing);
      if (prev?.id === thing.prev) continue;
      thing.prev = prev?.id;
      if (!prev) thing.pair = NOBODY;
      else thing.pair = together && notes.remix.has(thing) && notes.remix.has(prev) ? maker : mark;
    }
  }

  /** What the page opens with: the first thing of its first part that holds something. */
  private first(): ThingStory | undefined {
    const band = this.bands.find((one) => one.room === '' && one.size > 0);
    return band && this.order.find((thing) => thing.band === band.id);
  }
}
