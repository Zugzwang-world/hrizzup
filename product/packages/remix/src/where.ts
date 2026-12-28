import { isWordy, keepIn, LAPTOP, PHONE, wideBox } from '@hrizzup/page';
import { type Desk, No } from './desk.ts';
import { nameOfThing, whatIs, whatThere } from './names.ts';
import type { Box, Thing } from './page.ts';
import { paperOf, putDown, type Sheet, shapeOf, tallIn } from './strew.ts';

/**
 * Where something goes, as people say it: "above the menu", "beside the photo", "first", "full width", "half", and in a
 * loose band "half on the photo", "bigger", "turned a little". Several with commas between them.
 */
export type Where = {
  readonly by?: 'above' | 'below' | 'beside' | 'on' | 'in' | 'first' | 'last';
  /** Next to what, as somebody called it: an id or words. */
  readonly what?: string;
  readonly side?: 'left' | 'right';
  readonly width?: 'full' | 'screen' | 'half' | 'third' | 'two thirds';
  readonly size?: 'bigger' | 'smaller';
  /** Degrees more than now, or straight. */
  readonly turn?: number | 'straight';
};

const WAYS_TO_SAY: readonly [RegExp, (found: RegExpExecArray) => Where][] = [
  [/^(?:(?:on|to|at) the )?(left|right)(?: side)?$/, (m) => ({ side: m[1] as 'left' })],
  [
    /^(?:(?:on|to|at) )?(?:the )?(left|right)(?:[- ]hand)?(?: side)? of (.+)$/,
    (m) => ({ by: 'beside', side: m[1] as 'left', what: m[2] }),
  ],
  [
    /^(?:beside|next to|alongside|by) (.+?)(?:,? on the (left|right))?$/,
    (m) => ({ by: 'beside', what: m[1], side: m[2] as 'left' }),
  ],
  [
    /^(?:right |just |directly )?(?:above|before|on top of|ahead of) (.+)$/,
    (m) => ({ by: 'above', what: m[1] }),
  ],
  [
    /^(?:right |just |directly )?(?:below|under|underneath|beneath|after|behind) (.+)$/,
    (m) => ({ by: 'below', what: m[1] }),
  ],
  [
    /^(?:first|at the (?:very )?(?:top|start|beginning)|(?:to the )?top|start)(?: (?:in|of|on) (.+))?$/,
    (m) => ({ by: 'first', what: m[1] }),
  ],
  [
    /^(?:last|at the (?:very )?(?:bottom|end)|(?:to the )?bottom|end)(?: (?:in|of|on) (.+))?$/,
    (m) => ({ by: 'last', what: m[1] }),
  ],
  [
    /^(?:(?:the )?full[- ]screen|fill(?:ing|s)? the (?:whole )?screen|as (?:big|large|tall) as the screen)$/,
    () => ({ width: 'screen' }),
  ],
  [
    /^(?:(?:the )?(?:full|whole)[- ]?(?:width)?|(?:from )?edge to edge|wide|across the page)$/,
    () => ({ width: 'full' }),
  ],
  [/^(?:a |one )?half(?: (?:the )?width)?$/, () => ({ width: 'half' })],
  [/^(?:a |one )?third(?: (?:the )?width)?$/, () => ({ width: 'third' })],
  [/^two[- ]thirds(?: (?:the )?width)?$/, () => ({ width: 'two thirds' })],
  [
    /^(?:half |partly |lying )?(?:on|over|across|overlapping) (.+)$/,
    (m) => ({ by: 'on', what: m[1] }),
  ],
  [/^(?:in|into|inside|within) (.+)$/, (m) => ({ by: 'in', what: m[1] })],
  [/^(?:a (?:bit|little) )?(?:bigger|larger)$/, () => ({ size: 'bigger' })],
  [/^(?:a (?:bit|little) )?smaller$/, () => ({ size: 'smaller' })],
  [/^(?:straight|upright|not turned)$/, () => ({ turn: 'straight' })],
  [
    /^(?:turned|tilted|leaning|crooked)(?: a (?:little|bit))?(?: to the (left|right))?$/,
    (m) => ({ turn: m[1] === 'left' ? -4 : 4 }),
  ],
  [
    /^turned (?:by )?(-?\d{1,3})(?: ?(?:°|degrees?))?(?: to the (left|right))?$/,
    (m) => ({ turn: Math.max(-45, Math.min(45, Number(m[1]))) * (m[2] === 'left' ? -1 : 1) }),
  ],
];

/** Reads it, part by part. Nothing it knows: undefined, so the answer can say what it does know. */
export function whereIn(said: string): Where | undefined {
  let where: Where = {};
  let some = false;
  const parts = said
    .toLowerCase()
    .replace(/[.!]+$/, '')
    .split(/\s*[,;]\s*|\s+and\s+(?=(?:full|half|a |bigger|smaller|turned|straight|first|last))/)
    .map((one) => one.trim())
    .filter(Boolean);
  for (const one of parts) {
    for (const [like, means] of WAYS_TO_SAY) {
      const found = like.exec(one);
      if (!found) continue;
      // "beside the photo, on the left": what is said later adds to it and takes nothing back
      const got = Object.entries(means(found)).filter(([, one]) => one !== undefined);
      where = { ...where, ...Object.fromEntries(got) };
      some = true;
      break;
    }
  }
  return some ? where : undefined;
}

export const KNOWN_PLACES =
  '“first”, “last”, “above t_…”, “below t_…”, “beside t_…”, “in b_…”, “on t_…” (half lying on it), “full width”, “half”, “a third”, “full screen”, “bigger”, “smaller”, “turned a little”, “straight”';

type At = NonNullable<Thing['at']>;
/** Words narrower than this break after every second one. */
const NOTE = 156;
const SHEETS = { phone: PHONE, wide: LAPTOP } as const;
const boxOn = (at: At, sheet: Sheet): Box => (sheet === 'phone' ? at.phone : wideBox(at));
/** From its highest corner to its lowest, turned as it is, and from its leftmost to its rightmost. */
function reaches({ x, y, w, h, r }: Box): {
  top: number;
  low: number;
  left: number;
  right: number;
} {
  const [sin, cos] = [Math.sin, Math.cos].map((of) => Math.abs(of((r * Math.PI) / 180))) as [
    number,
    number,
  ];
  const [wide, tall] = [(w * cos + h * sin) / 2, (w * sin + h * cos) / 2];
  const [mx, my] = [x + w / 2, y + h / 2];
  return { top: my - tall, low: my + tall, left: mx - wide, right: mx + wide };
}
const AIR = 12;
/** So little over an edge covers no word. */
const EDGE = 3;
function meets(one: Box, other: Box): boolean {
  const [a, b] = [reaches(one), reaches(other)];
  return (
    a.left + EDGE < b.right &&
    b.left + EDGE < a.right &&
    a.top + EDGE < b.low &&
    b.top + EDGE < a.low
  );
}
/** Words may need more room than the box they were given. */
const drawn = (desk: Desk, one: Thing, box: Box, sheet: Sheet): Box =>
  isWordy(one) ? { ...box, h: Math.max(box.h, tallIn(desk, one, box.w, sheet)) } : box;

type Laying = {
  /** What it may lie on. */
  readonly on?: string;
  /** Nothing at all may lie under it, not only no words. */
  readonly clear?: boolean;
};

/** How much of the smaller one lies under or over the other. */
function shared(one: Box, other: Box): number {
  const [a, b] = [reaches(one), reaches(other)];
  const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const tall = Math.min(a.low, b.low) - Math.max(a.top, b.top);
  const all = [a, b].map((box) => (box.right - box.left) * (box.low - box.top));
  return (Math.max(0, wide) * Math.max(0, tall)) / Math.min(...all);
}
/** So much more of it may be covered than before: turning something that lay on something else changes nothing. */
const MORE = 0.08;
/** Less than this was nobody's wish. */
const TOUCH = 0.03;

/**
 * Lays something somewhere in its loose band, on the phone's sheet and the laptop's. What would then cover words, or be covered with
 * its own, goes down with everything below it: what somebody arranged stays as they arranged it.
 */
function lay(
  desk: Desk,
  id: string,
  to: (own: Box, sheet: Sheet, others: ReadonlyMap<string, Box>) => Box,
  { on, clear = false }: Laying = {},
): void {
  const thing = desk.thing(id);
  if (!thing.at) return;
  const others = desk.within(thing.band).filter((one) => one.id !== id && one.at);
  const now = {} as Record<Sheet, Map<string, Box>>;
  const moved = new Set([id]);
  for (const sheet of ['phone', 'wide'] as const) {
    const boxes = new Map(others.map((one) => [one.id, boxOn(one.at as At, sheet)]));
    const seen = new Map(
      others.map((one) => [one.id, drawn(desk, one, boxes.get(one.id) as Box, sheet)]),
    );
    const before = drawn(desk, thing, boxOn(thing.at, sheet), sheet);
    const box = keepIn(to(boxOn(thing.at, sheet), sheet, seen), SHEETS[sheet]);
    const own = drawn(desk, thing, box, sheet);
    const inTheWay = others.filter((one) => {
      if (one.id === on || !(clear || isWordy(one) || isWordy(thing))) return false;
      const other = seen.get(one.id) as Box;
      const had = shared(before, other);
      return meets(own, other) && (clear || had < TOUCH || shared(own, other) > had + MORE);
    });
    if (inTheWay.length) {
      const from = Math.min(...inTheWay.map((one) => (boxes.get(one.id) as Box).y));
      const tops = inTheWay.map((one) => reaches(seen.get(one.id) as Box).top);
      const by = Math.ceil(reaches(own).low + AIR - Math.min(...tops));
      for (const [other, had] of boxes) {
        if (other === on || had.y < from) continue;
        boxes.set(other, { ...had, y: had.y + by });
        moved.add(other);
      }
    }
    now[sheet] = boxes.set(id, box);
  }
  for (const one of moved)
    desk.set(`things/${one}/at`, {
      phone: now.phone.get(one) as Box,
      wide: now.wide.get(one) as Box,
    });
}

/** A place for something in a loose band that has none yet: under what lies there, a little to one side. */
function placeFor(desk: Desk, thing: Thing, band: string): At {
  const there = desk.within(band).filter((one) => one.id !== thing.id && one.at);
  const box = (sheet: Sheet): Box => {
    const all = SHEETS[sheet];
    const low = Math.max(
      24,
      ...there.map(
        (one) =>
          reaches(drawn(desk, one, boxOn(one.at as At, sheet), sheet)).low +
          (sheet === 'phone' ? 16 : 30),
      ),
    );
    const w = (thing.is.startsWith('own/title') ? 330 : 260) * (sheet === 'phone' ? 1 : 1.6);
    const x = there.length % 2 ? all - w - 24 : 24;
    return keepIn({ x, y: low, w, h: tallIn(desk, thing, w, sheet), r: 0 }, all);
  };
  return { phone: box('phone'), wide: box('wide') };
}

/** Puts a thing into a band, right after another thing (null: before all of them), and leaves the old band tidy. */
function into(desk: Desk, id: string, band: string, after: string | null | undefined): void {
  const thing = desk.thing(id);
  const was = thing.band;
  const { way, hidden } = desk.band(band);
  if (hidden && was !== band) {
    throw new No(
      'shape',
      `That part is put aside, so nobody would see it there. Bring it back first: {"do":"place","on":"${band}","where":"last"}.`,
    );
  }
  if (after !== id) {
    const first = desk.within(band).find((one) => one.id !== id);
    const n = desk.page.things.findIndex((one) => one.id === first?.id);
    const before = after === null ? (desk.page.things[n - 1]?.id ?? null) : after;
    const last = desk
      .within(band)
      .filter((one) => one.id !== id)
      .at(-1)?.id;
    const to = after === undefined ? last : before;
    if (to !== undefined && to !== id) desk.do({ do: 'move', in: 'things', id, after: to });
  }
  if (was !== band) desk.set(`things/${id}/band`, band);
  if (way === 'free' && !desk.thing(id).at) {
    desk.set(`things/${id}/at`, placeFor(desk, desk.thing(id), band));
  }
  if (way !== 'free' && desk.thing(id).at) desk.cut(`things/${id}/at`);
  if (was !== band) desk.leave(was, band);
}

const STACKS = new Set(['one', 'list', 'free']);

/** Moves one thing to where somebody said. Says what it did, as the end of a sentence: "above the menu". */
export function toPlace(desk: Desk, id: string, where: Where): string {
  const said: string[] = [];
  const { shelf } = desk;
  // what was put aside comes back when somebody gives it a place
  if (desk.thing(id).hidden) desk.cut(`things/${id}/hidden`);
  const seen = (room: string) => desk.bandsOf(room).filter((one) => !one.hidden);
  const what = () => {
    const found = whatIs(desk.page, shelf, where.what ?? '', ['thing', 'band', 'room']);
    if (!found || (!('thing' in found) && !('band' in found) && !('room' in found))) {
      throw new No(
        'gone',
        `I don’t find “${where.what}” on the page. There is: ${whatThere(desk.page, shelf)}.`,
      );
    }
    return found;
  };
  const called = (thing: Thing) => nameOfThing(thing, shelf);

  switch (where.by) {
    case 'above':
    case 'below': {
      const found = what();
      const above = where.by === 'above';
      if ('band' in found || 'room' in found) {
        const bands = 'room' in found ? desk.bandsOf(found.room.id) : [];
        const band = 'band' in found ? found.band : above ? bands[0] : bands.at(-1);
        if (!band) throw new No('gone', `That room is empty. Say “in ${where.what}”.`);
        into(desk, id, desk.bandBy(band.id, above ? 'before' : 'after'), undefined);
        said.push(`${where.by} ${band.title ? `“${band.title.slice(0, 30)}”` : 'that part'}`);
        break;
      }
      if (!('thing' in found) || found.thing.id === id) break;
      const { thing } = found;
      if (STACKS.has(desk.band(thing.band).way)) {
        const all = desk.within(thing.band).filter((one) => one.id !== id);
        const n = all.findIndex((one) => one.id === thing.id);
        into(desk, id, thing.band, above ? (all[n - 1]?.id ?? null) : thing.id);
        lay(
          desk,
          id,
          (own, _, others) => {
            const box = others.get(thing.id);
            if (!box) return own;
            const { top, low } = reaches(box);
            const over = { ...own, x: box.x, y: top - own.h - AIR };
            // where there is no room above it, it takes its place, and that one goes down
            const free = over.y >= 0 && ![...others.values()].some((one) => meets(over, one));
            return above ? { ...over, y: free ? over.y : top } : { ...over, y: low + AIR };
          },
          { clear: true },
        );
      } else {
        into(desk, id, desk.bandBy(thing.band, above ? 'before' : 'after'), undefined);
      }
      said.push(`${where.by} ${called(thing)}`);
      break;
    }
    case 'beside': {
      const found = what();
      if (!('thing' in found) || found.thing.id === id) {
        throw new No('gone', `Beside what? There is: ${whatThere(desk.page, shelf)}.`);
      }
      beside(desk, id, found.thing.id, where.side);
      said.push(`beside ${called(found.thing)}`);
      break;
    }
    case 'on': {
      const found = what();
      if (!('thing' in found) || found.thing.id === id) {
        throw new No('gone', `On what? There is: ${whatThere(desk.page, shelf)}.`);
      }
      onTop(desk, id, found.thing.id);
      said.push(`half on ${called(found.thing)}`);
      break;
    }
    case 'in': {
      const found = what();
      if ('room' in found) {
        const last = seen(found.room.id).at(-1);
        const band =
          last && STACKS.has(last.way) ? last.id : desk.addBand({ room: found.room.id }, last?.id);
        into(desk, id, band, undefined);
        said.push(`into “${found.room.name}”`);
      } else {
        const band =
          'band' in found ? found.band : 'thing' in found ? desk.band(found.thing.band) : undefined;
        if (band) into(desk, id, band.id, undefined);
        said.push(
          band?.title ? `into “${band.title.slice(0, 30)}”` : 'to another part of the page',
        );
      }
      break;
    }
    case 'first':
    case 'last': {
      const first = where.by === 'first';
      const found =
        where.what && !/^(the )?(page|site|website)$/.test(where.what) ? what() : undefined;
      const part =
        found && ('band' in found ? found.band : 'thing' in found && desk.band(found.thing.band));
      if (part) {
        into(desk, id, part.id, first ? null : undefined);
        said.push(first ? 'to the front of its part' : 'to the end of its part');
        break;
      }
      const room = found && 'room' in found ? found.room.id : desk.band(desk.thing(id).band).room;
      const bands = seen(room);
      const band = first ? bands[0] : bands.at(-1);
      if (band?.way === 'one') into(desk, id, band.id, first ? null : undefined);
      else {
        const home = band
          ? desk.bandBy(band.id, first ? 'before' : 'after')
          : desk.addBand({ room }, desk.page.bands.at(-1)?.id);
        into(desk, id, home, undefined);
      }
      said.push(first ? 'to the top' : 'to the end');
      break;
    }
  }
  if (where.side && !where.by) said.push(toSide(desk, id, where.side));
  if (where.width) said.push(widen(desk, id, where.width));
  if (where.size) said.push(grow(desk, id, where.size));
  if (where.turn !== undefined) said.push(turn(desk, id, where.turn));
  return said.join(', ');
}

/** "On the left" by itself: the first or last of those that stand beside each other, or how its words lie. */
function toSide(desk: Desk, id: string, side: 'left' | 'right'): string {
  const thing = desk.thing(id);
  const { way } = desk.band(thing.band);
  if (way === 'side' || way === 'grid' || way === 'strip') {
    into(desk, id, thing.band, side === 'left' ? null : undefined);
  } else if (thing.at) {
    const to = (box: Box, all: number) => ({ ...box, x: side === 'left' ? 16 : all - box.w - 16 });
    lay(desk, id, (own, sheet) => to(own, SHEETS[sheet]));
  } else if (desk.record(thing).look.align?.kind === 'choice') {
    desk.set(`things/${id}/look/align`, side);
  } else {
    throw new No('shape', `It stands by itself there. Say what it should be ${side} of.`);
  }
  return `to the ${side}`;
}

function beside(desk: Desk, id: string, by: string, side?: 'left' | 'right'): void {
  const near = desk.thing(by);
  const band = desk.band(near.band);
  if (band.way === 'free') {
    into(desk, id, band.id, by);
    lay(
      desk,
      id,
      (own, sheet, others) => {
        const box = others.get(by);
        if (!box) return own;
        const all = SHEETS[sheet];
        const w = Math.min(own.w, sheet === 'phone' ? 170 : 480);
        const next = {
          ...own,
          w,
          h: isWordy(desk.thing(id)) ? tallIn(desk, desk.thing(id), w, sheet) : own.h * (w / own.w),
        };
        const at = { left: box.x - w - 10, right: box.x + box.w + 10 };
        const fits = (one: 'left' | 'right') => at[one] >= 0 && at[one] + w <= all;
        const wants = side ?? (box.x + box.w / 2 > all / 2 ? 'left' : 'right');
        const here = [wants, wants === 'left' ? 'right' : 'left'].find((one) =>
          fits(one as 'left'),
        ) as 'left' | undefined;
        // on a phone there is often no room beside something: then it lies right under it
        return here
          ? { ...next, x: at[here], y: box.y }
          : { ...next, x: box.x, y: reaches(box).low + AIR };
      },
      { clear: true },
    );
    return;
  }
  if (band.way === 'side' || band.way === 'grid' || band.way === 'strip') {
    const all = desk.within(band.id).filter((one) => one.id !== id);
    const n = all.findIndex((one) => one.id === by);
    into(desk, id, band.id, side === 'left' ? (all[n - 1]?.id ?? null) : by);
    const many = desk.within(band.id).length;
    if (band.way === 'side' && many > (band.wide ?? 2) && many <= 4) {
      desk.set(`bands/${band.id}/wide`, many);
    }
    return;
  }
  // one under another so far: these two get a band of their own, and what came after goes on below it
  const all = desk.within(band.id).filter((one) => one.id !== id);
  const n = all.findIndex((one) => one.id === by);
  const pair = { way: 'side' as const, wide: 2 as const };
  let home = band.id;
  if (all.length === 1) {
    desk.set(`bands/${band.id}/way`, 'side');
    desk.set(`bands/${band.id}/wide`, 2);
  } else {
    const next = all[n + 1];
    if (next) desk.split(band.id, next.id);
    if (n > 0) {
      home = desk.bandBy(band.id, 'after', { ...pair, ground: band.ground });
      desk.set(`things/${by}/band`, home);
    } else {
      desk.set(`bands/${band.id}/way`, 'side');
      desk.set(`bands/${band.id}/wide`, 2);
    }
  }
  into(desk, id, home, side === 'left' ? null : by);
}

/** A note can only lie on a photo that is larger than the note. Two that lie there by themselves can have that room. */
function roomFor(desk: Desk, id: string, under: string): void {
  const photo = desk.thing(under);
  if (photo.is !== 'own/picture' || !photo.at || desk.within(photo.band).length > 2) return;
  const words = isWordy(desk.thing(id));
  const grown = (sheet: Sheet): Box => {
    const box = boxOn(photo.at as At, sheet);
    const w = words ? 338 : SHEETS[sheet] * (sheet === 'phone' ? 0.72 : 0.38);
    if (box.w >= w) return box;
    const x = box.x - (w - box.w) / 2;
    return keepIn({ ...box, x, w, h: Math.round(tallIn(desk, photo, w, sheet)) }, SHEETS[sheet]);
  };
  desk.set(`things/${under}/at`, { phone: grown('phone'), wide: grown('wide') });
}

/** Room above something, for what is going to hang over its upper edge: it goes down with everything that lies no higher. */
function makeWay(
  desk: Desk,
  id: string,
  under: string,
  top: (own: Box, sheet: Sheet, box: Box) => number,
): void {
  const { at: own, band } = desk.thing(id);
  const { at } = desk.thing(under);
  if (!own || !at) return;
  const by = (sheet: Sheet) =>
    Math.max(0, Math.ceil(boxOn(at, sheet).y - top(boxOn(own, sheet), sheet, boxOn(at, sheet))));
  const [phone, wide] = [by('phone'), by('wide')];
  const from = { phone: at.phone.y, wide: wideBox(at).y };
  for (const one of desk.within(band)) {
    if (one.id === id || !one.at) continue;
    const down = (sheet: Sheet, more: number) => {
      const box = boxOn(one.at as At, sheet);
      return box.y < from[sheet] ? box : { ...box, y: box.y + more };
    };
    desk.set(`things/${one.id}/at`, { phone: down('phone', phone), wide: down('wide', wide) });
  }
}

/** Half lying on something, which only a loose band can hold: if they aren't in one, the two get one. */
function onTop(desk: Desk, id: string, under: string): void {
  let band = desk.band(desk.thing(under).band);
  if (band.way !== 'free') {
    const all = desk.within(band.id).filter((one) => one.id !== id);
    const n = all.findIndex((one) => one.id === under);
    if (STACKS.has(band.way) && all[n + 1]) desk.split(band.id, (all[n + 1] as Thing).id);
    const free = desk.bandBy(band.id, 'after', { way: 'free', ground: band.ground });
    into(desk, under, free, undefined);
    const thing = desk.thing(under);
    const w = 320;
    desk.set(`things/${under}/at`, {
      phone: { x: 20, y: 24, w, h: Math.round(tallIn(desk, thing, w, 'phone')), r: 0 },
    });
    band = desk.band(free);
  }
  into(
    desk,
    id,
    band.id,
    desk
      .within(band.id)
      .filter((one) => one.id !== id)
      .at(-1)?.id,
  );
  for (const one of [under, id])
    if (!desk.thing(one).at) desk.set(`things/${one}/at`, placeFor(desk, desk.thing(one), band.id));
  // words on a photo are a note that somebody taped to it: they bring their paper
  const { is, tie } = desk.thing(id);
  if (is !== 'own/title' && isWordy(desk.thing(id)) && !isWordy(desk.thing(under)) && !tie)
    desk.set(`things/${id}/tie`, 'tape');
  roomFor(desk, id, under);
  const words = isWordy(desk.thing(id));
  const below = desk.thing(under);
  const photo = below.is === 'own/picture';
  const says = photo && Boolean((below.fill as { says?: unknown } | null)?.says);
  /** Where it comes to lie, for a box to lie on. */
  const to = (own: Box, sheet: Sheet, box: Box): Box => {
    const least = NOTE + paperOf(desk.page, desk.thing(id), sheet).beside;
    const w = words
      ? Math.min(Math.max(own.w, least), Math.max(least, Math.min(340, box.w * 0.6)))
      : Math.min(Math.max(own.w, box.w * 0.5), box.w * 0.62);
    const h = words ? tallIn(desk, desk.thing(id), w, sheet) : own.h * (w / own.w);
    const right = box.x + box.w / 2 <= SHEETS[sheet] / 2 + 20;
    const x = right ? box.x + box.w - w * 0.8 : box.x - w * 0.2;
    const print = photo ? box.w * shapeOf(desk, below) : box.h;
    // on a photo it lies half; of words it touches the last corner, so that they can be read
    const over = isWordy(below) ? Math.min(h * 0.55, box.h * 0.2) : h * 0.55;
    const next = { x, y: box.y + Math.max(0, print - over), w, h, r: right ? 3 : -3 };
    if (!says) return next;
    // something is written under this one: it hangs over the upper edge, and stays clear of the foot when it is turned a little more
    const { top, low } = reaches({ ...next, y: 0, r: 8 });
    return { ...next, y: Math.min(box.y - h * 0.45, box.y + print - 4 - (low - top + h) / 2) };
  };
  if (says)
    makeWay(desk, id, under, (own, sheet, box) => reaches({ ...to(own, sheet, box), r: 8 }).top);
  lay(desk, id, (own, sheet, others) => to(own, sheet, others.get(under) as Box), { on: under });
  const low = desk.thing(id).at?.phone as Box;
  if ((band.tall ?? 0) < low.y + low.h + 24)
    desk.set(`bands/${band.id}/tall`, Math.ceil(low.y + low.h + 24));
}

/** As wide as that, on both sheets, and as tall as it is then. */
const spread = (desk: Desk, id: string, width: (all: number) => number, x?: number) =>
  lay(desk, id, (own, sheet) => {
    const w = width(SHEETS[sheet]);
    const thing = desk.thing(id);
    const h = isWordy(thing) ? tallIn(desk, thing, w, sheet) : own.h * (w / own.w);
    return { ...own, w, h, ...(x === undefined ? {} : { x, r: 0 }) };
  });

function widen(desk: Desk, id: string, width: NonNullable<Where['width']>): string {
  const thing = desk.thing(id);
  const band = desk.band(thing.band);
  const alone = desk.within(band.id).length === 1;
  const own = (): string => {
    if (alone) return band.id;
    const all = desk.within(band.id);
    const next = all[all.findIndex((one) => one.id === id) + 1];
    if (STACKS.has(band.way) && next) desk.split(band.id, next.id);
    // the first of them stays where it is, with the words above it
    if (desk.within(band.id).length === 1) return band.id;
    const { ground } = band;
    const made = desk.bandBy(band.id, 'after', ground ? { ground } : {});
    into(desk, id, made, undefined);
    return made;
  };
  if (width === 'full' || width === 'screen') {
    if (band.way === 'free' && width === 'full') {
      spread(desk, id, (all) => all, 0);
      return 'from edge to edge';
    }
    const mine = own();
    if (desk.band(mine).way === 'free') loosen(desk, mine, false);
    desk.set(`bands/${mine}/way`, width === 'screen' ? 'full' : 'one');
    desk.set(`bands/${mine}/edge`, 'window');
    return width === 'screen' ? 'as large as the screen' : 'from edge to edge';
  }
  const [span, wide] = { half: [1, 2], third: [1, 3], 'two thirds': [2, 3] }[width] as [
    1 | 2,
    2 | 3,
  ];
  const says = {
    half: 'half as wide',
    third: 'a third as wide',
    'two thirds': 'two thirds as wide',
  }[width];
  if (band.way === 'free') {
    spread(desk, id, (all) => (all * span) / wide - 16);
    return says;
  }
  if (band.way === 'strip') {
    throw new No(
      'shape',
      `In rows ("strip") everything is as wide as it is. Lay it side by side first: {"do":"band","on":"${band.id}","way":"side"}.`,
    );
  }
  if (band.way !== 'side' && band.way !== 'grid') {
    // it needs a neighbour to be half of something: the one that follows, or the one before
    const all = desk.within(band.id);
    const n = all.findIndex((one) => one.id === id);
    const near = all[n + 1] ?? all[n - 1];
    if (near) beside(desk, near.id, id, all[n + 1] ? 'right' : 'left');
    else desk.set(`bands/${band.id}/way`, 'side');
  }
  const now = desk.thing(id).band;
  if (desk.band(now).wide !== wide && desk.within(now).length <= wide)
    desk.set(`bands/${now}/wide`, wide);
  desk.set(
    `things/${id}/span`,
    Math.min(span * Math.max(1, Math.floor((desk.band(now).wide ?? wide) / wide)), 4),
  );
  // of two in a row of three, the other one takes what is left
  const other = desk.within(now).filter((one) => one.id !== id);
  if (other.length === 1 && desk.band(now).wide === 3)
    desk.set(`things/${other[0]?.id}/span`, 3 - span);
  return says;
}

function grow(desk: Desk, id: string, way: 'bigger' | 'smaller'): string {
  const thing = desk.thing(id);
  const up = way === 'bigger';
  if (thing.at) {
    const by = up ? 1.25 : 0.8;
    const one = (box: Box, wide: number) =>
      keepIn(
        {
          ...box,
          w: box.w * by,
          h: box.h * by,
          x: box.x - (box.w * (by - 1)) / 2,
          y: box.y - (box.h * (by - 1)) / 2,
        },
        wide,
      );
    const phone = one(thing.at.phone, PHONE);
    // turned as it is, its corners reach the edges of the sheet before it is as wide as the sheet
    if (Math.abs(phone.w - thing.at.phone.w) < 1) {
      throw new No('shape', `It is already as ${up ? 'large' : 'small'} as it gets.`);
    }
    lay(desk, id, (own, sheet) => one(own, SHEETS[sheet]));
    return way;
  }
  const size = desk.record(thing).look.size;
  if (size?.kind === 'choice' && size.options) {
    const names = size.options.map((o) => o.name);
    const now = names.indexOf(
      String((thing.look as Record<string, unknown>)?.size ?? size.default),
    );
    const next = names[Math.min(names.length - 1, Math.max(0, now + (up ? 1 : -1)))];
    if (next !== undefined && next !== names[now]) {
      desk.set(`things/${id}/look/size`, next);
      return way;
    }
  }
  const band = desk.band(thing.band);
  if (band.way === 'side' || band.way === 'grid') {
    const span = Math.min(band.wide ?? 2, Math.max(1, (thing.span ?? 1) + (up ? 1 : -1)));
    if (span !== (thing.span ?? 1)) {
      desk.set(`things/${id}/span`, span);
      return way;
    }
  }
  if (up && band.edge !== 'window') return widen(desk, id, 'full');
  if (!up) return widen(desk, id, 'half');
  throw new No('shape', `It is already as ${up ? 'large' : 'small'} as it gets.`);
}

function turn(desk: Desk, id: string, by: number | 'straight'): string {
  const { at } = desk.thing(id);
  // a cut-out can be turned wherever it stands
  const own = desk.record(desk.thing(id)).look.turn;
  if (!at && own?.kind === 'number') {
    const now = Number((desk.thing(id).look as { turn?: number } | null)?.turn ?? own.default ?? 0);
    const { min = -45, max = 45 } = own;
    desk.set(
      `things/${id}/look/turn`,
      by === 'straight' ? 0 : Math.max(min, Math.min(max, now + by)),
    );
    return by === 'straight' ? 'straight' : 'turned a little';
  }
  if (!at) {
    throw new No(
      'shape',
      'Only things in a loose band can be turned. Say “on t_…” first, or make its band way “free”.',
    );
  }
  lay(desk, id, (own) => ({
    ...own,
    r: by === 'straight' ? 0 : Math.max(-45, Math.min(45, own.r + by)),
  }));
  return by === 'straight' ? 'straight' : 'turned a little';
}

/** Turns a band into a loose one or back, and gives or takes the places of what lies in it. */
export function loosen(desk: Desk, band: string, free: boolean): void {
  const all = desk.within(band);
  if (!free) {
    for (const one of all) if (one.at) desk.cut(`things/${one.id}/at`);
    return;
  }
  if (all.every((one) => !one.at)) putDown(desk, band);
  for (const one of desk.within(band))
    if (!one.at) desk.set(`things/${one.id}/at`, placeFor(desk, one, band));
  const low = Math.max(
    200,
    ...desk.within(band).map((one) => (one.at?.phone.y ?? 0) + (one.at?.phone.h ?? 0)),
  );
  desk.set(`bands/${band}/tall`, Math.ceil(low + 24));
}
