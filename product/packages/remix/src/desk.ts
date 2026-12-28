import { chance, nameOf } from '@hrizzup/letters';
import { apply, type ElementRecord, type FileFacts, isWordy, same } from '@hrizzup/page';
import { between } from './between.ts';
import type { Band, Box, Json, Op, Page, Thing } from './page.ts';
import { recordAt, type Shelf } from './record.ts';
import { makeRoom, putDownAgain } from './strew.ts';

/** Why something wasn't done, in the words of the site's calls, and what to do instead, in plain ones. */
export type Why = 'shape' | 'gone' | 'locked' | 'full';
export class No extends Error {
  readonly why: Why;
  constructor(why: Why, says: string) {
    super(says);
    this.why = why;
  }
}

const SIGNS = 'abcdefghijklmnopqrstuvwxyz0123456789';
/** Names for new things. With a seed the same ones every time, for pictures and tests. */
export function namer(seed?: string): (kind: 't' | 'b' | 'l' | 'r' | 'i' | 'k') => string {
  let n = 0;
  const from = seed === undefined ? 0 : Number.parseInt(nameOf(seed).slice(1, 8), 36);
  return (kind) => {
    const bytes = new Uint8Array(8);
    if (seed === undefined) crypto.getRandomValues(bytes);
    else for (let i = 0; i < 8; i++) bytes[i] = Math.floor(chance(n, i, from) * 252);
    n++;
    return `${kind}_${[...bytes].map((b) => SIGNS[b % 36]).join('')}`;
  };
}

export const MOST = { bands: 40, things: 120, rooms: 8, lists: 12, items: 60 } as const;

/** How tall each photo is for its width. */
export type Shapes = { readonly [file: string]: number };
export const shapesOf = (
  files: Readonly<Record<string, Pick<FileFacts, 'wide' | 'tall'>>> = {},
): Shapes =>
  Object.fromEntries(
    Object.entries(files).flatMap(([id, { wide, tall }]) =>
      wide && tall ? [[id, tall / wide]] : [],
    ),
  );

/** Where changes are worked out: the page as it would be, step after step, and at the end what became different. */
export class Desk {
  readonly was: Page;
  page: Page;
  readonly shelf: Shelf;
  readonly name: ReturnType<typeof namer>;
  readonly shapes: Shapes;

  constructor(
    page: Page,
    shelf: Shelf,
    name: ReturnType<typeof namer> = namer(),
    shapes: Shapes = {},
  ) {
    this.was = page;
    this.page = page;
    this.shelf = shelf;
    this.shapes = shapes;
    // the same seed twice must not name two things alike
    this.name = (kind) => {
      for (;;) {
        const id = name(kind);
        if (!this.named(id)) return id;
      }
    };
  }

  private named(id: string): boolean {
    const { bands, things, lists, rooms } = this.page;
    return [bands, things, lists, rooms].some((all) => all.some((one) => one.id === id));
  }

  /** What became of it, as steps. */
  get ops(): Op[] {
    return between(this.was, this.page);
  }
  do(...ops: Op[]): void {
    this.page = apply(this.page, ops).page;
  }
  set(at: string, to: Json): void {
    this.do({ do: 'set', at, to });
  }
  cut(at: string): void {
    this.do({ do: 'cut', at });
  }

  thing(id: string): Thing {
    const one = this.page.things.find((t) => t.id === id);
    if (!one) throw new No('gone', `There is no ${id} on the page.`);
    return one;
  }
  band(id: string): Band {
    const one = this.page.bands.find((b) => b.id === id);
    if (!one) throw new No('gone', `There is no ${id} on the page.`);
    return one;
  }
  /** What stands in a band, in reading order. */
  within(band: string): Thing[] {
    return this.page.things.filter((one) => one.band === band);
  }
  bandsOf(room: string): Band[] {
    return this.page.bands.filter((one) => one.room === room);
  }
  record(thing: Pick<Thing, 'is' | 'ver'>): ElementRecord {
    const record = recordAt(this.shelf, thing.is, thing.ver);
    if (!record) throw new No('gone', `“${thing.is}” isn’t on the shelf.`);
    return record;
  }

  /** A new band. `after` null puts it first of all. */
  addBand(band: Partial<Omit<Band, 'id'>>, after: string | null | undefined): string {
    if (this.page.bands.length >= MOST.bands) {
      throw new No('full', `A page holds ${MOST.bands} bands, and this one is full.`);
    }
    const id = this.name('b');
    const one: Band = { id, room: '', way: 'one', ...band };
    // “no ground of its own” is a band without one, not one with nothing in it: steps are sent as JSON
    for (const name of Object.keys(one) as (keyof Band)[])
      if (one[name] === undefined) delete one[name];
    this.do(
      after === undefined
        ? { do: 'add', in: 'bands', one }
        : { do: 'add', in: 'bands', one, after },
    );
    return id;
  }

  /** A new band right before or after another, in the same room. */
  bandBy(id: string, side: 'before' | 'after', band: Partial<Omit<Band, 'id'>> = {}): string {
    const n = this.page.bands.findIndex((one) => one.id === id);
    const after = side === 'after' ? id : (this.page.bands[n - 1]?.id ?? null);
    return this.addBand({ room: this.band(id).room, ...band }, after);
  }

  /**
   * Cuts a band in two so that something can stand between: what comes from `first` on moves into a band of its own that
   * looks the same. Nothing happens when nothing comes after.
   */
  split(id: string, first: string): string | undefined {
    const all = this.within(id);
    const n = all.findIndex((one) => one.id === first);
    if (n < 0) return undefined;
    const { id: _, title, ...same } = this.band(id);
    if (n === 0) return undefined;
    const next = this.bandBy(id, 'after', { ...same });
    for (const one of all.slice(n)) this.set(`things/${one.id}/band`, next);
    return next;
  }

  /** The loose parts this put things down on, and where. */
  readonly putDown = new Map<string, ReadonlyMap<string, { phone: Box; wide: Box }>>();

  /** What went without anybody asking for it, to be told. */
  readonly notes: string[] = [];

  /**
   * A band somebody took the last thing out of goes too. The words above it go with that thing, if it has its new part to
   * itself; otherwise it is said that they went.
   */
  leave(id: string, to?: string): void {
    const band = this.page.bands.find((one) => one.id === id);
    if (!band || this.within(id).length > 0) return;
    const next = this.page.bands.find((one) => one.id === to);
    if (band.title && next && !next.title && this.within(next.id).length === 1) {
      this.set(`bands/${next.id}/title`, band.title);
    } else if (band.title)
      this.notes.push(`The words above it, “${band.title}”, went with the empty part.`);
    this.do({ do: 'drop', in: 'bands', id });
  }

  /** Is anything about this part, or in it, not as it was? */
  private touched(band: Band): boolean {
    const was = this.was.bands.find((one) => one.id === band.id);
    const before = this.was.things.filter((one) => one.band === band.id);
    return !same([was, before], [band, this.within(band.id)]);
  }

  /** One thing fills a screen, with its words over it. A second one gets a screen of its own, and the words after it go along. */
  private oneFills(): void {
    for (const band of [...this.page.bands]) {
      if (band.way !== 'full' || !this.touched(band)) continue;
      const [, ...more] = this.within(band.id).filter((one) => !isWordy(one));
      // from the end, so that each cut leaves what comes before it as it was
      for (const one of more.reverse()) this.split(band.id, one.id);
    }
  }

  /**
   * What only makes sense in one way of lying goes when a band lies another way: columns, how many of them a thing takes, how
   * tall a loose sheet is. A band that lost something doesn't keep an empty column for it, a loose one holds all that lies in
   * it, and one with neither things nor words goes. Only bands this touched.
   */
  tidy(): void {
    this.oneFills();
    putDownAgain(this);
    makeRoom(this);
    for (const band of [...this.page.bands]) {
      if (!this.touched(band)) continue;
      const now = this.within(band.id);
      const had = this.was.things.filter((one) => one.band === band.id).length;
      if (!now.length && !band.title) {
        this.do({ do: 'drop', in: 'bands', id: band.id });
        continue;
      }
      const at = `bands/${band.id}`;
      if (band.way === 'side' && now.length === 1 && had > 1) this.set(`${at}/way`, 'one');
      const { way } = this.band(band.id);
      const columns = way === 'side' || way === 'grid';
      if (!columns && band.wide !== undefined) this.cut(`${at}/wide`);
      if (columns && band.wide && had > now.length && now.length < band.wide) {
        this.set(`${at}/wide`, Math.max(2, now.length));
      }
      if (way !== 'free' && band.tall !== undefined) this.cut(`${at}/tall`);
      if (way === 'free') {
        const low = Math.max(
          0,
          ...now.map((one) => (one.at ? one.at.phone.y + one.at.phone.h : 0)),
        );
        if (low + 24 > (band.tall ?? 0)) this.set(`${at}/tall`, Math.ceil(low + 24));
      }
      const wide = columns ? (this.band(band.id).wide ?? 2) : 0;
      for (const one of now) {
        if (one.span === undefined) continue;
        if (!columns || now.length === 1) this.cut(`things/${one.id}/span`);
        else if (one.span > wide) this.set(`things/${one.id}/span`, wide);
      }
    }
  }
}
