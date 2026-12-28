import { isFar, matches } from './card.ts';
import { chance, newId } from './chance.ts';
import { FLOORS } from './knowledge/looks.ts';
import { goesOf } from './lexicon.ts';
import type {
  BandLike,
  ItemLike,
  Json,
  ListLike,
  Op,
  PageLike,
  RecordLike,
  ShelfLike,
  ThingLike,
} from './page.ts';
import type { Act, BandLook, Where } from './pattern.ts';
import { pointer, recipeFor } from './pour.ts';
import { cardOfThing, field, lifeOfPage } from './see.ts';
import type { Facets } from './types.ts';

/**
 * The brain's hands: they carry an idea out as the builder's own small steps, and touch nothing else.
 * A working copy keeps every step right after the one before it.
 */
export type Bound = Readonly<Record<string, string>>;

export class CantDo extends Error {}

const SPAN: Readonly<Record<string, true>> = { side: true, grid: true };

export class Hands {
  readonly ops: Op[] = [];
  private readonly bands: BandLike[];
  private readonly things: ThingLike[];
  private readonly next: () => number;
  private readonly page: PageLike;
  private readonly bound: Bound;
  private readonly value: Json | undefined;
  private readonly shelf: ShelfLike | undefined;
  /** What a name stands for when it was only made on the way: a new list, a new room. */
  private readonly made = new Map<string, string>();
  private readonly lists: ListLike[] = [];
  /** The name of the piece of the shelf that was chosen, for the line somebody reads. */
  chosen: string | undefined;

  constructor(
    page: PageLike,
    bound: Bound,
    value: Json | undefined,
    seed: string,
    shelf?: ShelfLike,
  ) {
    this.page = page;
    this.bound = bound;
    this.value = value;
    this.shelf = shelf;
    this.bands = page.bands.map((band) => ({ ...band }));
    this.things = page.things.map((thing) => ({ ...thing }));
    this.next = chance(seed);
  }

  do(act: Act): void {
    switch (act.act) {
      case 'way':
        this.look(this.bandOf(act.of), act);
        break;
      case 'own': {
        // Only how the new part looks: what the idea is called in the book doesn't belong on a page.
        const { act: _, of, ...look } = act;
        this.own(of, look);
        break;
      }
      case 'up':
        this.up(act.of, act.to);
        break;
      case 'first':
        this.first(act.of);
        break;
      case 'next':
        this.beside(act.of, act.to, act.side ?? 'after');
        break;
      case 'span':
        this.onThing(act.of, 'span', act.to);
        break;
      case 'gather':
        if (act.of === 'day') this.gatherDays();
        else this.gather(act.way);
        break;
      case 'title':
        this.set(`bands/${this.bandOf(act.of).id}/title`, this.fill('{value}'), undefined);
        break;
      case 'name':
        this.set(`lists/${this.id(act.of)}/name`, this.fill('{value}'), undefined);
        break;
      case 'hide':
        this.hide(act.of);
        break;
      case 'add':
        this.add(act.is, 1, this.say(act.fill), act.where, act.band, act.look);
        break;
      case 'piece':
        this.piece(act.wants, act.pour, act.where, act.band, act.far);
        break;
      case 'swap':
        this.swap(act.of, act.wants, act.pour);
        break;
      case 'split':
        this.split(act.of);
        break;
      case 'write':
        this.write(act.of, act.field, this.say(act.to));
        break;
      case 'answer':
        this.answer(act.of);
        break;
      case 'dress':
        this.onThing(act.of, `look/${act.field}`, act.to);
        break;
      case 'back':
        this.onThing(act.of, 'back', { words: this.fill(act.words) });
        break;
      case 'opens':
        this.onThing(act.of, 'does', { ...this.thing(act.of).does, open: this.fill(act.to) });
        break;
      case 'power':
        this.onThing(act.of, 'does', { ...this.thing(act.of).does, power: act.to });
        break;
      case 'light':
        this.set('look/light', act.to, this.page.look.light);
        break;
      case 'dial': {
        const now = this.page.look.dials[act.which];
        const own = act.of ? this.thing(act.of) : undefined;
        const from = own?.tone?.[act.which] ?? now;
        const to = Math.max(0, Math.min(100, from + act.by));
        if (own) this.onThing(act.of as string, 'tone', { ...own.tone, [act.which]: to });
        else this.set(`look/dials/${act.which}`, to, now);
        break;
      }
      case 'text':
        this.set('look/text', act.to, this.page.look.text);
        break;
      case 'hand':
        this.set('look/hand', act.to, this.page.look.hand);
        break;
      case 'letters': {
        const { way, set } = this.page.look.letters;
        this.set('look/letters/way', act.way, way);
        if (act.set) this.set('look/letters/set', act.set, set);
        break;
      }
      case 'tie':
        if (act.of) this.onThing(act.of, 'tie', act.to);
        else this.set('look/tie', act.to, this.page.look.tie);
        break;
      case 'ground':
        this.ground(act.of);
        break;
      case 'floor':
        this.floor(act.to, act.of);
        break;
      case 'room':
        this.room(this.fill(act.called), act.takes);
        break;
      case 'fact':
        this.fact(act.which);
        break;
      case 'list':
        this.list(this.fill(act.called), act.as);
        break;
      case 'item':
        this.item(act.of, act.set);
        break;
      case 'row': {
        const [list] = this.line(act.of);
        if (list.items.length >= 60) throw new CantDo('the list is full');
        const one = { id: newId('i', this.next), name: this.fill(act.says) };
        this.ops.push({ do: 'add', in: `lists/${list.id}/items`, one });
        break;
      }
      case 'link':
        this.set(`facts/links/${this.id(act.of)}/says`, this.fill(act.says), undefined);
        break;
    }
  }

  private id(name: string): string {
    if (name.startsWith('#')) return name.slice(1);
    const id = this.made.get(name) ?? this.bound[name];
    if (id === undefined) throw new CantDo(`nothing is called ${name}`);
    return id;
  }

  private thing(name: string): ThingLike {
    const id = this.id(name);
    const thing =
      this.things.find((one) => one.id === id) ??
      // A list stands on the page through whatever shows it.
      this.showing(id);
    if (!thing) throw new CantDo(`${name} isn't on the page`);
    return thing;
  }

  private bandOf(name: string): BandLike {
    const id = this.id(name);
    const band =
      this.bands.find((one) => one.id === id) ??
      this.bands.find((one) => one.id === this.thing(name).band);
    if (!band) throw new CantDo(`${name} has no band`);
    return band;
  }

  /** Fills '{value}', '{list#}' (an id), '{list*}' (a name) and '{item.note}' (a field of a line). */
  private fill(text: string): string {
    return text
      .replace(/\{([a-z]+)\*\}/g, (_, name: string) => {
        const fact = this.id(name);
        if (fact.startsWith('=')) return fact.slice(1);
        const [list, item] = this.line(name);
        return (item ?? list).name;
      })
      .replace(/\{([a-z]+)\.([a-z]+)\}/g, (_, name: string, of: string) => {
        const [list, item] = this.line(name);
        if (of === 'n') return String(list.items.length);
        const value = item?.[of as 'name' | 'note' | 'picture' | 'price' | 'when'];
        if (!value) throw new CantDo(`${name} has no ${of}`);
        return value;
      })
      .replace(/\{value\}/g, () => {
        if (typeof this.value !== 'string') throw new CantDo('an answer is missing');
        return this.value;
      })
      .replace(/\{([a-z]+)#\}/g, (_, name: string) => this.id(name));
  }

  /** The list, and the line of it, that a name stands for. */
  private line(name: string): [ListLike, ItemLike | undefined] {
    const [id, row] = this.id(name).split('/');
    const list = [...this.page.lists, ...this.lists].find((one) => one.id === id);
    if (!list) throw new CantDo(`${name} is no list`);
    return [list, list.items.find((one) => one.id === row)];
  }

  private say(fill: Json): Json {
    if (fill === '{value}') {
      if (this.value === undefined) throw new CantDo('an answer is missing');
      return this.value;
    }
    if (typeof fill === 'string') return this.fill(fill);
    if (Array.isArray(fill)) return fill.map((one) => this.say(one));
    if (fill && typeof fill === 'object') {
      return Object.fromEntries(Object.entries(fill).map(([key, one]) => [key, this.say(one)]));
    }
    return fill;
  }

  private set(at: string, to: Json, was: Json | undefined): void {
    if (to !== was) this.ops.push({ do: 'set', at, to });
  }

  /** Sets one field of a thing, unless it holds that already. */
  private onThing(name: string, at: string, to: Json): void {
    const thing = this.thing(name);
    const now = at
      .split('/')
      .reduce<unknown>(
        (value, part) => (value as Record<string, unknown> | undefined)?.[part],
        thing,
      );
    if (JSON.stringify(now) === JSON.stringify(to)) return;
    this.ops.push({ do: 'set', at: `things/${thing.id}/${at}`, to });
  }

  /** Writes a text into a thing. A text that is poured in from elsewhere on the page isn't overwritten. */
  private write(name: string, at: string, to: Json): void {
    const fill = this.thing(name).fill;
    if (!fill || typeof fill !== 'object' || Array.isArray(fill)) throw new CantDo('no fill');
    const now = fill[at];
    if (now !== undefined && typeof now !== 'string') throw new CantDo('that is poured in');
    this.onThing(name, `fill/${at}`, to);
  }

  /** An answer goes where the element asked for it, and brings the group it lies in when that isn't there. */
  private answer(name: string): void {
    const [id, group = '', part] = this.id(name).split('/');
    const thing = this.things.find((one) => one.id === id);
    if (!thing || this.value === undefined) throw new CantDo('there is nothing to answer');
    const now = (thing.fill as Record<string, Json> | null)?.[group];
    const at = `things/${thing.id}/fill/${group}`;
    if (part === undefined) this.ops.push({ do: 'set', at, to: this.value });
    else if (now) this.ops.push({ do: 'set', at: `${at}/${part}`, to: this.value });
    else this.ops.push({ do: 'set', at, to: { [part]: this.value } });
  }

  /** The first sentence of a text goes above it, larger; the rest stays where it is, word for word. */
  private split(name: string): void {
    const thing = this.thing(name);
    const text = field(thing.fill, 'text') ?? '';
    const end = text.match(/^.{12,160}?[.!?…](?=\s)/su)?.[0].length ?? 0;
    const rest = text.slice(end).trim();
    if (end === 0 || rest.length < 40) throw new CantDo('there is no first sentence to lift out');
    const band = this.bandOf(name);
    const first: ThingLike = {
      id: newId('t', this.next),
      band: band.id,
      is: 'own/words',
      ver: 1,
      fill: { text: text.slice(0, end) },
      look: { as: 'lead', size: 'big' },
    };
    const at = this.things.indexOf(thing);
    this.ops.push(
      { do: 'add', in: 'things', one: first, after: this.things[at - 1]?.id ?? null },
      { do: 'set', at: `things/${thing.id}/fill/text`, to: rest },
    );
    this.things.splice(at, 0, first);
  }

  /** Every single picture below the first part of the page goes into one thing, in the order they stand. */
  private gather(way: 'wall' | 'two' | 'strip'): void {
    const front = this.bands.filter((band) => band.room === '');
    const singles = this.things.filter((thing) => {
      const at = front.findIndex((band) => band.id === thing.band);
      return thing.is === 'own/picture' && !thing.hidden && at > 0;
    });
    const pictures = singles.flatMap((thing) => {
      const picture = field(thing.fill, 'picture');
      const says = field(thing.fill, 'says');
      return picture ? [{ id: newId('i', this.next), picture, ...(says ? { says } : {}) }] : [];
    });
    const [first] = singles;
    if (!first || pictures.length < 3) throw new CantDo('there are too few pictures');
    this.add('own/pictures', 1, { pictures }, { at: 'before', of: `#${first.id}` }, {}, { way });
    for (const { id } of singles) {
      this.ops.push({ do: 'drop', in: 'things', id });
      this.things.splice(
        this.things.findIndex((thing) => thing.id === id),
        1,
      );
    }
    for (const id of new Set(singles.map((thing) => thing.band))) {
      if (this.things.some((thing) => thing.band === id)) continue;
      this.ops.push({ do: 'drop', in: 'bands', id });
      this.bands.splice(
        this.bands.findIndex((band) => band.id === id),
        1,
      );
    }
  }

  /** Days that stand under each other go into one part of the page, side by side, in their order. */
  private gatherDays(): void {
    const days = this.things.filter((thing) => thing.is === 'own/day' && !thing.hidden);
    const [first] = days;
    if (!first || days.length < 3) throw new CantDo('there are too few days');
    const from = this.bands.find((band) => band.id === first.band) as BandLike;
    const band = this.newBand(from.room, from.id, { way: 'strip', edge: 'window' });
    for (const day of days) this.put(day, band, undefined);
  }

  private look(band: BandLike, look: BandLook): void {
    for (const key of ['way', 'wide', 'air', 'edge', 'title'] as const) {
      const to = look[key];
      if (to === undefined || band[key] === to) continue;
      this.ops.push({ do: 'set', at: `bands/${band.id}/${key}`, to });
      Object.assign(band, { [key]: to });
    }
    if (look.way && !SPAN[look.way] && band.wide !== undefined && look.wide === undefined) {
      this.ops.push({ do: 'cut', at: `bands/${band.id}/wide` });
      delete band.wide;
    }
  }

  private newBand(room: string, after: string | null, look: BandLook = {}): BandLike {
    const band: BandLike = { id: newId('b', this.next), room, way: 'one', ...clean(look) };
    this.ops.push({ do: 'add', in: 'bands', one: band, after });
    const at = after === null ? 0 : this.bands.findIndex((one) => one.id === after) + 1;
    this.bands.splice(at, 0, band);
    return band;
  }

  /** The band before this one in the whole list, or null for the first. */
  private before(band: BandLike): string | null {
    const at = this.bands.indexOf(band);
    return at > 0 ? (this.bands[at - 1]?.id ?? null) : null;
  }

  private inside(band: BandLike): ThingLike[] {
    return this.things.filter((thing) => thing.band === band.id);
  }

  private put(thing: ThingLike, band: BandLike, after: string | null | undefined): void {
    if (thing.band !== band.id) {
      const left = this.bands.find((one) => one.id === thing.band);
      this.ops.push({ do: 'set', at: `things/${thing.id}/band`, to: band.id });
      thing.band = band.id;
      // A part nobody gave a title goes with its last thing, as it does when somebody drags it away.
      if (left && !left.title && this.inside(left).length === 0) {
        this.ops.push({ do: 'drop', in: 'bands', id: left.id });
        this.bands.splice(this.bands.indexOf(left), 1);
      }
    }
    if (after === undefined) return;
    this.ops.push({ do: 'move', in: 'things', id: thing.id, after });
    this.things.splice(this.things.indexOf(thing), 1);
    const at = after === null ? 0 : this.things.findIndex((one) => one.id === after) + 1;
    this.things.splice(at, 0, thing);
  }

  private own(name: string, look: BandLook): void {
    const thing = this.thing(name);
    const band = this.bandOf(name);
    const all = this.inside(band);
    if (all.length === 1) {
      this.look(band, look);
      return;
    }
    const after = all[0] === thing ? this.before(band) : band.id;
    this.put(thing, this.newBand(band.room, after, look), undefined);
  }

  private up(name: string, to: 'top' | 'second' | 'end'): void {
    const isBand = this.bands.some((one) => one.id === this.id(name));
    let band = this.bandOf(name);
    if (!isBand && this.inside(band).length > 1) {
      this.own(name, {});
      band = this.bandOf(name);
    }
    const others = this.bands.filter((one) => one.room === band.room && one !== band);
    const after =
      to === 'top' ? null : to === 'second' ? (others[0]?.id ?? null) : (others.at(-1)?.id ?? null);
    if (this.before(band) === after) return;
    this.ops.push({ do: 'move', in: 'bands', id: band.id, after });
    this.bands.splice(this.bands.indexOf(band), 1);
    const at = after === null ? 0 : this.bands.findIndex((one) => one.id === after) + 1;
    this.bands.splice(at, 0, band);
  }

  private first(name: string): void {
    const thing = this.thing(name);
    const others = this.inside(this.bandOf(name)).filter((one) => one !== thing);
    const at = others[0] ? this.things.indexOf(others[0]) : -1;
    if (at < 0 || this.things.indexOf(thing) < at) return;
    this.put(thing, this.bandOf(name), this.things[at - 1]?.id ?? null);
  }

  private beside(name: string, to: string, side: 'before' | 'after'): void {
    const thing = this.thing(name);
    const other = this.thing(to);
    if (thing === other) throw new CantDo('one thing can’t stand beside itself');
    let band = this.bandOf(to);
    const company = this.inside(band).filter((one) => one !== thing && one !== other);
    if (company.length > 0) {
      band = this.newBand(band.room, band.id, { way: 'side', wide: 2 });
      this.put(other, band, undefined);
    } else {
      this.look(band, { way: 'side', wide: 2 });
    }
    const rest = this.things.filter((one) => one !== thing);
    const before = rest[rest.indexOf(other) - 1]?.id ?? null;
    this.put(thing, band, side === 'after' ? other.id : before);
  }

  private place(where: Where, look: BandLook | undefined): { band: BandLike; after?: string } {
    if (where.at === 'with') {
      const band = this.bandOf(where.of);
      return { band, after: this.thing(where.of).id };
    }
    if (where.at === 'in') {
      const room = this.id(where.of);
      const inside = this.bands.filter((one) => one.room === room).at(-1);
      const last = inside ?? this.bands.at(-1);
      const empty = inside && !this.things.some((thing) => thing.band === inside.id);
      if (empty) {
        if (look) this.look(inside, look);
        return { band: inside };
      }
      return { band: this.newBand(room, last?.id ?? null, look) };
    }
    if ((where.at === 'after' || where.at === 'before') && this.stands(where.of)) {
      const band = this.bandOf(where.of);
      return {
        band: this.newBand(band.room, where.at === 'after' ? band.id : this.before(band), look),
      };
    }
    const front = this.bands.filter((band) => band.room === '');
    const after =
      where.at === 'top'
        ? null
        : where.at === 'second'
          ? (front[0]?.id ?? null)
          : (front.at(-1)?.id ?? null);
    return { band: this.newBand('', after, look) };
  }

  private add(
    is: string,
    ver: number,
    fill: Json,
    where: Where,
    on?: BandLook,
    look: Json = {},
  ): ThingLike {
    const { band, after } = this.place(where, on);
    const thing: ThingLike = { id: newId('t', this.next), band: band.id, is, ver, fill, look };
    this.ops.push({ do: 'add', in: 'things', one: thing, ...(after ? { after } : {}) });
    const at = after ? this.things.findIndex((one) => one.id === after) + 1 : this.things.length;
    this.things.splice(at, 0, thing);
    return thing;
  }

  /** The piece of the shelf that suits best and can hold what is poured into it. */
  private suited(
    wants: Facets,
    pour: string | undefined,
    not?: string,
    isFromAfar = false,
  ): { record: RecordLike; fill: Json } {
    const list =
      pour === undefined ? undefined : this.page.lists.find((l) => l.id === this.id(pour));
    // A piece from the same part of life as what it holds comes before one that only has the right kind.
    const life = goesOf([
      ...(list ? [list.name, ...list.items.map((item) => item.name)] : []),
      ...(this.page.facts.loves ?? []),
      ...(this.page.facts.for ?? []),
      this.page.line,
    ]);
    const afar = isFromAfar ? lifeOfPage(this.page, this.shelf) : undefined;
    let best: { record: RecordLike; fill: Json } | undefined;
    let most = 0.49;
    for (const record of this.shelf?.cards ?? []) {
      if (record.waits || record.key === not) continue;
      const recipe = list && recipeFor(record, list, this.shelf);
      if (list && !recipe) continue;
      const card = cardOfThing(
        { id: '', band: '', is: record.key, ver: record.version, fill: {}, look: {} },
        this.shelf,
      );
      if (afar && !isFar(card.goes, afar)) continue;
      const near = card.goes.some((word) => life.includes(word)) ? 0.4 : 0;
      const suits = matches(wants, card);
      const fit = suits + near + this.next() * 0.2;
      if (suits < 0.5 || fit <= most) continue;
      most = fit;
      best = { record, fill: list && recipe ? pointer(list, recipe) : {} };
    }
    if (!best) throw new CantDo('nothing on the shelf suits');
    this.chosen = best.record.name ?? 'a piece from the shelf';
    return best;
  }

  /** False for a list that nothing on the page shows yet. */
  private stands(name: string): boolean {
    const id = this.id(name);
    return !this.page.lists.some((one) => one.id === id) || this.showing(id) !== undefined;
  }

  private showing(list: string): ThingLike | undefined {
    return this.things.find(
      (one) => !one.hidden && JSON.stringify(one.fill).includes(`lists/${list}"`),
    );
  }

  /** A piece of the shelf. A list that stood there plainly moves into it, so nothing is shown twice. */
  private piece(
    wants: Facets,
    pour: string | undefined,
    where: Where,
    look?: BandLook,
    isFromAfar?: true,
  ): void {
    if (pour !== undefined && this.showing(this.id(pour))?.is === 'own/list') {
      this.swap(pour, wants, pour, isFromAfar);
      return;
    }
    const { record, fill } = this.suited(wants, pour, undefined, isFromAfar);
    this.add(record.key, record.version, fill, where, look);
  }

  private swap(name: string, wants: Facets, pour: string | undefined, isFromAfar?: true): void {
    const thing = this.thing(name);
    const { record, fill } = this.suited(wants, pour, thing.is, isFromAfar);
    this.ops.push(
      { do: 'set', at: `things/${thing.id}/is`, to: record.key },
      { do: 'set', at: `things/${thing.id}/ver`, to: record.version },
      { do: 'set', at: `things/${thing.id}/fill`, to: fill },
      { do: 'set', at: `things/${thing.id}/look`, to: {} },
    );
  }

  private hide(name: string): void {
    const id = this.id(name);
    const band = this.bands.find((one) => one.id === id);
    this.ops.push({
      do: 'set',
      at: band ? `bands/${id}/hidden` : `things/${this.thing(name).id}/hidden`,
      to: true,
    });
  }

  private ground(name: string): void {
    const fill = this.thing(name).fill;
    const file =
      fill && typeof fill === 'object' && !Array.isArray(fill)
        ? Object.values(fill).find((one) => typeof one === 'string' && one.startsWith('f_'))
        : undefined;
    if (typeof file !== 'string') throw new CantDo('there is no picture in it');
    this.set('look/ground', { sort: 'photo', file }, undefined);
  }

  /** A real paper, cloth, wood or wall under one part of the page, or under all of it. */
  private floor(to: string, name: string | undefined): void {
    const sort = FLOORS[to];
    if (!sort) throw new CantDo(`there is no ground called ${to}`);
    const ground = { sort, is: to };
    if (name) this.ops.push({ do: 'set', at: `bands/${this.bandOf(name).id}/ground`, to: ground });
    else this.set('look/ground', ground, undefined);
  }

  private room(called: string, takes: readonly string[]): void {
    const word =
      called
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 30) || 'more';
    if (this.page.rooms.length >= 8 || this.page.rooms.some((one) => one.word === word)) {
      throw new CantDo('there is such a page already, or no room for one');
    }
    const id = newId('r', this.next);
    this.ops.push({ do: 'add', in: 'rooms', one: { id, word, name: called } });
    this.made.set('room', id);
    const last = this.bands.at(-1)?.id ?? null;
    const band = this.newBand(id, last);
    for (const name of takes) this.put(this.thing(name), band, undefined);
  }

  private fact(which: 'hours' | 'place' | 'phone' | 'song' | 'loves' | 'for' | 'line'): void {
    const value = this.value;
    if (value === undefined) throw new CantDo('an answer is missing');
    if (which === 'loves' || which === 'for') {
      const now = this.page.facts[which] ?? [];
      const said = typeof value === 'string' ? [value] : [];
      this.set(`facts/${which}`, [...now, ...said].slice(0, which === 'for' ? 3 : 12), undefined);
    } else if (which === 'place' && typeof value === 'string') {
      this.set('facts/place', { words: value }, undefined);
    } else if (which === 'song' && typeof value === 'string') {
      this.set('facts/song', { link: value, title: value }, undefined);
    } else if (which === 'line') {
      this.set('line', value, this.page.line);
    } else {
      this.set(`facts/${which}`, value, undefined);
    }
  }

  private list(called: string, as: string): void {
    const names = Array.isArray(this.value) ? this.value : [this.value];
    const items = names
      .filter((name): name is string => typeof name === 'string' && name.trim() !== '')
      .slice(0, 60)
      .map((name) => ({ id: newId('i', this.next), name: name.trim() }));
    if (items.length === 0) throw new CantDo('an answer is missing');
    const id = newId('l', this.next);
    this.ops.push({ do: 'add', in: 'lists', one: { id, name: called, items } });
    this.lists.push({ id, name: called, items });
    this.made.set(as, id);
  }

  private item(name: string, set: 'note' | 'when' | 'price' | 'picture' | 'off'): void {
    const [list, item] = this.id(name).split('/');
    if (set === 'off') {
      this.set(`lists/${list}/items/${item}/off`, true, undefined);
      return;
    }
    if (typeof this.value !== 'string') throw new CantDo('an answer is missing');
    this.set(`lists/${list}/items/${item}/${set}`, this.value, undefined);
  }
}

function clean(look: BandLook): BandLook {
  return Object.fromEntries(Object.entries(look).filter(([, value]) => value !== undefined));
}
