import { matches } from './card.ts';
import { chance, newId } from './chance.ts';
import type { BandLike, Json, Op, PageLike, RecordLike, ShelfLike, ThingLike } from './page.ts';
import type { Act, BandLook, Where } from './pattern.ts';
import { cardOfThing } from './see.ts';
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
      case 'own':
        this.own(act.of, act);
        break;
      case 'up':
        this.up(act.of, act.to);
        break;
      case 'first':
        this.first(act.of);
        break;
      case 'next':
        this.beside(act.of, act.to, act.side ?? 'after');
        break;
      case 'add':
        this.add(act.is, 1, this.say(act.fill), act.where, act.band);
        break;
      case 'piece':
        this.piece(act.wants, act.pour, act.where, act.band);
        break;
      case 'swap':
        this.swap(act.of, act.wants, act.pour);
        break;
      case 'hide':
        this.hide(act.of);
        break;
      case 'light':
        this.set('look/light', act.to, this.page.look.light);
        break;
      case 'dial': {
        const now = this.page.look.dials[act.which];
        this.set(`look/dials/${act.which}`, Math.max(0, Math.min(100, now + act.by)), now);
        break;
      }
      case 'text':
        this.set('look/text', act.to, this.page.look.text);
        break;
      case 'letters':
        this.set('look/letters/way', act.way, this.page.look.letters.way);
        break;
      case 'tie':
        if (act.of) this.set(`things/${this.thing(act.of).id}/tie`, act.to, undefined);
        else this.set('look/tie', act.to, this.page.look.tie);
        break;
      case 'ground':
        this.ground(act.of);
        break;
      case 'back':
        this.set(
          `things/${this.thing(act.of).id}/back`,
          { words: this.fill(act.words) },
          undefined,
        );
        break;
      case 'opens':
        this.set(`things/${this.thing(act.of).id}/does`, { open: this.fill(act.to) }, undefined);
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
    }
  }

  private id(name: string): string {
    const id = this.made.get(name) ?? this.bound[name];
    if (id === undefined) throw new CantDo(`nothing is called ${name}`);
    return id;
  }

  private thing(name: string): ThingLike {
    const id = this.id(name);
    const thing =
      this.things.find((one) => one.id === id) ??
      // A list stands on the page through whatever shows it.
      this.things.find((one) => !one.hidden && JSON.stringify(one.fill).includes(`lists/${id}"`));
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

  /** Fills '{value}', '{name#}' (an id) and leaves everything else as it is. */
  private fill(text: string): string {
    return text
      .replace(/\{value\}/g, () => {
        if (typeof this.value !== 'string') throw new CantDo('an answer is missing');
        return this.value;
      })
      .replace(/\{([a-z]+)#\}/g, (_, name: string) => this.id(name));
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
      this.ops.push({ do: 'set', at: `things/${thing.id}/band`, to: band.id });
      thing.band = band.id;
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
    const at = this.things.indexOf(other);
    this.put(thing, band, side === 'after' ? other.id : (this.things[at - 1]?.id ?? null));
  }

  private place(where: Where, look: BandLook | undefined): { band: BandLike; after?: string } {
    if (where.at === 'with') {
      const band = this.bandOf(where.of);
      return { band, after: this.thing(where.of).id };
    }
    if (where.at === 'after' || where.at === 'before') {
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

  private add(is: string, ver: number, fill: Json, where: Where, look?: BandLook): ThingLike {
    const { band, after } = this.place(where, look);
    const thing: ThingLike = { id: newId('t', this.next), band: band.id, is, ver, fill, look: {} };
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
  ): { record: RecordLike; fill: Json } {
    const list =
      pour === undefined ? undefined : this.page.lists.find((l) => l.id === this.id(pour));
    const many = list?.items.length ?? 0;
    let best: { record: RecordLike; fill: Json } | undefined;
    let most = 0.49;
    for (const record of this.shelf?.all() ?? []) {
      if (record.waits || record.key === not) continue;
      const recipe = record.recipes?.find(
        (one) => one.from === 'list' && many >= (one.least ?? 1) && many <= (one.most ?? 60),
      );
      if (list && !recipe) continue;
      const card = cardOfThing(
        { id: '', band: '', is: record.key, ver: record.version, fill: {}, look: {} },
        this.shelf,
      );
      const fit = matches(wants, card) + this.next() * 0.2;
      if (fit <= most) continue;
      most = fit;
      const into = recipe?.into ?? 'list';
      best = {
        record,
        fill: list && recipe ? { [into]: { $from: `lists/${list.id}`, as: recipe.as } } : {},
      };
    }
    if (!best) throw new CantDo('nothing on the shelf suits');
    return best;
  }

  private piece(wants: Facets, pour: string | undefined, where: Where, look?: BandLook): void {
    const { record, fill } = this.suited(wants, pour);
    this.add(record.key, record.version, fill, where, look);
  }

  private swap(name: string, wants: Facets, pour: string | undefined): void {
    const thing = this.thing(name);
    const { record, fill } = this.suited(wants, pour, thing.is);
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

  private fact(which: 'hours' | 'place' | 'phone' | 'song' | 'loves' | 'for'): void {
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
    this.made.set(as, id);
  }

  private item(name: string, set: 'note' | 'when' | 'price' | 'off'): void {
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
