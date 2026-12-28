import { chance, nameOf } from '@hrizzup/letters';
import { isWordy, keepIn, LAPTOP, PHONE, type Thing } from '@hrizzup/page';
import type { Desk } from './desk.ts';
import { jumpOf, turned } from './dress.ts';
import type { Box, Page } from './page.ts';

/** How tall words come out, in the units of a loose sheet: letters are 17 of them high there, on a phone and on a laptop. */
const LETTER = 17;

function lines(text: string, each: number): number {
  let n = 0;
  for (const part of text.split('\n')) {
    let left = 0;
    n++;
    for (const word of part.split(/\s+/)) {
      const long = [...word].length + 1;
      if (left && left + long > each + 1) {
        n++;
        left = 0;
      }
      left += long;
    }
  }
  return n;
}

/** How wide a letter of each typeface is, beside how high. */
const NARROW: Readonly<Record<string, number>> = { narrow: 0.42, mono: 0.61, typewriter: 0.61 };

/** The same for the letters of a title, of which the widest count: too much room is better than words over words. */
const TITLE = 0.68;

/** What a line of a list, of links or of facts has around its words. */
const AROUND = 42;
/** A line under a photo. */
const CAPTION = 36;

/**
 * A thing's height in a box this wide, in the units of its sheet. For words it is worked out from the words, as the page will
 * draw them, so that nothing comes to lie over them.
 */
export function tallIn(
  on: { page: Page; record: Desk['record'] },
  thing: Thing,
  w: number,
): number {
  const { fill, look } = thing as unknown as {
    fill: Record<string, unknown>;
    look: { size?: string; as?: string; way?: string; shape?: string; hours?: boolean } | null;
  };
  const text = (value: unknown) => {
    const from = (value as { $from?: string } | undefined)?.$from;
    if (from === 'name' || from === 'line') return on.page[from];
    return typeof value === 'string' ? value : value ? 'Some words of theirs' : '';
  };
  const wide = NARROW[on.page.look.text] ?? 0.53;
  const high = (value: unknown, size = LETTER) =>
    text(value) ? lines(text(value), w / (size * wide)) * size * 1.55 : 0;
  type Row = Partial<Record<'name' | 'note' | 'says' | 'price' | 'when' | 'picture', unknown>>;
  const rows = (value: unknown): readonly Row[] => {
    if (Array.isArray(value)) return value;
    const from = (value as { $from?: string } | undefined)?.$from;
    if (from === 'facts/links') return on.page.facts.links ?? [];
    return on.page.lists.find((one) => `lists/${one.id}` === from)?.items ?? [];
  };
  /** A line of a list: its name beside a price or a day, and what is said about it below. */
  const row = ({ name, says, note, price, when, picture }: Row) => {
    const beside = (w - (picture ? 62 : 0)) * (price || when ? 0.68 : 1);
    const each = beside / (LETTER * wide);
    const said = lines(text(name ?? says), each) + (note ? lines(text(note), each) : 0);
    return Math.max(said * LETTER * 1.55, picture ? 58 : 0);
  };
  const all = (value: unknown, around = AROUND) =>
    rows(value).reduce((sum, one) => sum + row(one) + around, 0);
  // as a loud page and a part with a tone of its own set their titles
  const jump = jumpOf(turned(on.page.look.dials, thing.tone));
  switch (thing.is) {
    case 'own/title': {
      const said = text(fill.text);
      const letters = [...said].length;
      // a short one that is huge fills its width in one line, as the page sets it
      const longest =
        look?.size === 'huge' && letters <= 14
          ? Math.max(4, letters)
          : Math.max(4, ...said.split(/\s+/).map((word) => [...word].length));
      const most = { small: 23, normal: 18 + w * 0.036, big: 21 + w * 0.085, huge: 500 };
      const size = Math.min(
        Math.max(most[(look?.size ?? 'normal') as 'big'] ?? 30, look?.size === 'big' ? 44 : 23) *
          jump,
        w / (longest * TITLE),
      );
      const around = look?.size === 'huge' ? size * 0.3 : 0;
      return lines(said, w / (size * TITLE)) * size * 1.16 + around + high(fill.under, 19) + 20;
    }
    case 'own/words': {
      const size = { small: 0.88, big: 1.4 }[look?.size ?? ''] ?? (look?.as === 'lead' ? 1.3 : 1);
      return high(fill.text, LETTER * size) + 12;
    }
    case 'own/link': {
      const card = look?.as === 'card';
      return (
        high(fill.says) + high(fill.note) + (card && fill.picture ? w * 0.36 : 0) + (card ? 40 : 34)
      );
    }
    case 'own/links':
      return high(fill.title) + all(fill.links, look?.as === 'buttons' ? 52 : 36) + 12;
    case 'own/list': {
      // each photo stands above its words, two beside each other where there is room for them
      const beside = look?.as === 'pictures' ? Math.max(1, Math.floor(w / 190)) : 0;
      const photos = beside ? rows(fill.items).filter((one) => one.picture).length : 0;
      const title = fill.title ? high(fill.title, 23) + 18 : 0;
      return title + (all(fill.items) || 90) + (photos * w) / Math.max(1, beside) + 8;
    }
    case 'own/day': {
      const photos = rows(fill.pictures).length;
      const when = [fill.day, fill.place, fill.people].filter(Boolean).length;
      return (
        when * 24 +
        high(fill.title, w > 700 ? 29 : 24) +
        high(fill.text) +
        Math.ceil(photos / 2) * (w * 0.5 + CAPTION) +
        (fill.to ? 30 : 0) +
        48
      );
    }
    case 'own/pictures': {
      const photos = rows(fill.pictures);
      const beside = look?.way === 'one' ? 1 : look?.way === 'two' ? 2 : Math.floor(w / 240) || 1;
      const each = (w / beside) * 0.86 + (photos.some((one) => one.says) ? CAPTION : 0) + 12;
      return high(fill.title, 23) + Math.ceil(Math.max(1, photos.length) / beside) * each + 12;
    }
    case 'own/player':
      return look?.as === 'line' ? 90 : w * (look?.as === 'wide' ? 0.62 : 1) + 130;
    case 'own/picture': {
      const shape = { tall: 1.34, wide: 0.6 }[look?.shape ?? ''] ?? 1;
      return w * shape + (fill.says ? lines(text(fill.says), w / 8) * 22 + 12 : 0);
    }
    case 'own/facts': {
      const { facts } = on.page;
      const hours = look?.hours === false ? 0 : (facts.hours?.week.length ?? 0);
      return (Object.keys(facts).length + hours) * 44 + 40;
    }
    default:
      return w / (on.record(thing).size?.narrow ?? 1);
  }
}

/** The same roll for the same thing, so that a page looks the same whenever it is worked out. */
const roll = (id: string, n: number) =>
  chance(n, 11, Number.parseInt(nameOf(id).slice(1, 8), 36)) * 2 - 1;

/** Puts everything in a loose part down on it, and remembers how. */
export function putDown(desk: Desk, band: string): void {
  const all = strew(desk, desk.within(band));
  for (const [id, at] of all) desk.set(`things/${id}/at`, at);
  desk.putDown.set(band, all);
}

/** Once every change is made: what was put down goes down again, as large as its words are by now, unless somebody moved any of it. */
export function putDownAgain(desk: Desk): void {
  for (const [band, all] of desk.putDown) {
    const now = desk.within(band);
    const as = (at?: Thing['at']) =>
      [at?.phone, at?.wide].map((box) => box && [box.x, box.y, box.w, box.h, box.r]).join();
    if (!now.length || desk.band(band).way !== 'free') continue;
    if (now.every((one) => all.has(one.id) && as(all.get(one.id)) === as(one.at)))
      putDown(desk, band);
  }
}

/**
 * Things as somebody would put them down on a table: each where there is the most room, never quite straight, photos a little over
 * each other's edges, nothing over any words. Once for a phone and once for a laptop.
 */
function strew(desk: Desk, things: readonly Thing[]): Map<string, { phone: Box; wide: Box }> {
  const out = new Map<string, { phone: Box; wide: Box }>();
  const [phone, wide] = [PHONE, LAPTOP].map((sheet) => on(desk, things, sheet));
  for (const { id } of things) {
    const [a, b] = [phone?.get(id), wide?.get(id)];
    if (a && b) out.set(id, { phone: a, wide: b });
  }
  return out;
}

function on(desk: Desk, things: readonly Thing[], sheet: number): Map<string, Box> {
  const small = sheet === PHONE;
  const columns = small ? 2 : 4;
  const [edge, gap] = small ? [18, 18] : [48, 30];
  const column = (sheet - 2 * edge) / columns;
  /** How far down each column is taken. */
  const taken = Array.from({ length: columns }, () => edge);
  const found = new Map<string, Box>();
  for (const thing of things) {
    const words = isWordy(thing);
    const title = thing.is === 'own/title';
    const large = !words && desk.record(thing).size?.page === true;
    const span = small ? (words || large ? 2 : 1) : title || large ? 2 : 1;
    const w = words
      ? column * span - gap * (small && !title ? 3 : 1)
      : column * span * (1 + 0.07 * roll(thing.id, 0));
    const h = tallIn(desk, thing, w);
    // the place that is highest up; of two the same the one further left
    let at = 0;
    const top = (from: number) => Math.max(...taken.slice(from, from + span));
    for (let from = 0; from + span <= columns; from++) if (top(from) < top(at) - 1) at = from;
    const shift = words ? 0 : roll(thing.id, 1);
    const x = edge + at * column + (words ? gap / 2 : shift * gap * 0.5);
    const y = top(at) + (words ? gap : gap * (0.35 + 0.35 * shift));
    const r = title ? 0 : words ? 0.8 * roll(thing.id, 2) : 3.6 * roll(thing.id, 2);
    const box = keepIn({ x, y, w, h, r }, sheet);
    found.set(thing.id, box);
    // a turned thing needs a little more than its height
    const low = box.y + box.h + Math.abs(Math.sin((r * Math.PI) / 180)) * w * 0.5;
    for (let from = at; from < at + span; from++) taken[from] = low + (words ? gap * 0.6 : 0);
  }
  return found;
}

/**
 * Words that got larger push down what lay below them, by as much as they grew, so that an arrangement somebody made stays as they
 * made it and still nothing lies over anything it didn't lie over before.
 */
export function makeRoom(desk: Desk): void {
  const was = { page: desk.was, record: (thing: Thing) => desk.record(thing) };
  for (const band of desk.page.bands) {
    if (band.way !== 'free') continue;
    for (const sheet of ['phone', 'wide'] as const) {
      const moved = new Map<string, Box>();
      const boxes = desk.within(band.id).flatMap((thing) => {
        const box = thing.at?.[sheet];
        return box ? [{ thing, box }] : [];
      });
      const now = (one: { thing: Thing; box: Box }) => moved.get(one.thing.id) ?? one.box;
      for (const one of boxes.sort((a, b) => a.box.y - b.box.y)) {
        const { thing, box } = one;
        const before = desk.was.things.find((other) => other.id === thing.id);
        const old = before?.at?.[sheet];
        if (!before || !old || !isWordy(thing) || !isWordy(before)) continue;
        if (before.band !== thing.band || old.y !== box.y || old.w !== box.w) continue;
        const had = Math.max(old.h, tallIn(was, before, old.w));
        const more = Math.round(tallIn(desk, thing, box.w) - had);
        if (more < 6) continue;
        const bottom = now(one).y + had;
        for (const other of boxes) {
          const at = now(other);
          if (other !== one && at.y > bottom - 24)
            moved.set(other.thing.id, { ...at, y: at.y + more });
        }
      }
      for (const [id, box] of moved) desk.set(`things/${id}/at/${sheet}`, box);
    }
  }
}
