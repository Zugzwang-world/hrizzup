import { isObject, type JsonObject, sorted } from './json.ts';
import { hasIds, partsOf, pathOf, placeIn } from './path.ts';
import { keepBothIn } from './place/boxes.ts';
import type { Json, Op, Page } from './types.ts';

/**
 * Steps change a page here and nowhere else. `apply` never touches the page it is given and never throws: what it can't do any more,
 * because its target is gone, is left out and reported in `left`.
 *
 * **To the letter.** `back` takes everything back exactly, as text, on a page that went through `clean` once: every object on the way
 * to a change is written again with its keys in order, so the same changes give the same text everywhere.
 *
 * What a caller should know beyond the five ops:
 * - A band that goes takes its things along, a room its bands; `back` brings all of them.
 * - A thing can only be in a band that is there, a band in a room that is there. So in one step the band comes first, and what would
 *   leave a thing without its band is left out.
 * - `add` to a list that isn't there yet makes it. `cut` on something inside a list takes it out, and an emptied list goes too
 *   (never the page's own four, nor a list's items). `drop` always leaves the list.
 * - `set` one number past the end of a plain list adds to it. Ids never change.
 * - A thing's `tone`, `back`, `does` and `from` are made when something is set in them, and go when nothing is left in them.
 * - A box that would leave the sheet sideways is pushed back in.
 */
export type Applied = { page: Page; back: Op[]; left: Op[] };

export function apply(page: Page, ops: readonly Op[]): Applied {
  let now = page as unknown as JsonObject;
  const back: Op[][] = [];
  const left: Op[] = [];
  for (const op of ops) {
    for (const one of withWhatItHolds(now, op)) {
      const done = change(now, one);
      if (done) {
        now = done.now;
        back.push(done.back);
      } else left.push(op);
    }
  }
  return { page: now as unknown as Page, back: back.reverse().flat(), left };
}

/** The page as `apply` keeps it: keys in order, nothing empty where nothing should be, every box on its sheet. */
export function clean(page: Page): Page {
  const out = sorted(page) as unknown as JsonObject;
  if (Array.isArray(out.things)) out.things = out.things.map(cleanThing);
  return out as unknown as Page;
}

type Done = { now: JsonObject; back: Op[] } | null;
type Alter = (holder: Json) => { holder: Json; back: Op[] } | null;

const OWN_LISTS = new Set(['rooms', 'bands', 'things', 'lists']);
/** The parts of a thing that are there only while they hold something. */
const WHILE_HELD = new Set(['tone', 'back', 'does', 'from']);

/** One of the page's own lists, whatever a broken step has made of it. */
const listOf = (page: JsonObject, list: string): JsonObject[] => {
  const found = page[list];
  return Array.isArray(found) ? found.filter(isObject) : [];
};

const isEmpty = (value: Json | undefined) => isObject(value) && Object.keys(value).length === 0;

function cleanThing(thing: Json): Json {
  if (!isObject(thing)) return thing;
  const out: JsonObject = {};
  for (const key of Object.keys(thing)) {
    const value = thing[key] as Json;
    if (!(WHILE_HELD.has(key) && isEmpty(value)))
      out[key] = key === 'at' ? keepBothIn(value) : value;
  }
  return out;
}

/** The object with one key set, or taken out, and its keys in order. */
function put(object: JsonObject, key: string, value: Json | undefined): JsonObject {
  const out: JsonObject = {};
  for (const one of [...new Set([...Object.keys(object), key])].sort()) {
    const kept = one === key ? value : object[one];
    if (kept !== undefined) out[one] = kept;
  }
  return out;
}

const own = (object: JsonObject, key: string): Json | undefined =>
  Object.hasOwn(object, key) ? object[key] : undefined;

const swap = (list: readonly Json[], place: number, value: Json): Json[] =>
  list.map((one, i) => (i === place ? value : one));

/** Goes down to the holder of the last part, lets `alter` change it, and writes the way back up. */
function into(node: Json, parts: readonly string[], alter: Alter): ReturnType<Alter> {
  const [part, ...rest] = parts;
  if (part === undefined) return alter(node);
  if (Array.isArray(node)) {
    const place = placeIn(node, part);
    const done = place < 0 ? null : into(node[place] as Json, rest, alter);
    return done && { holder: swap(node, place, done.holder), back: done.back };
  }
  if (!isObject(node) || !Object.hasOwn(node, part)) return null;
  const done = into(node[part] as Json, rest, alter);
  return done && { holder: put(node, part, done.holder), back: done.back };
}

function change(page: JsonObject, op: Op): Done {
  const parts = partsOf('at' in op ? op.at : op.in);
  if (parts.length === 0 || parts.includes('__proto__') || parts[0] === 'v') return null;
  const done =
    op.do === 'set'
      ? set(page, parts, op.to)
      : op.do === 'cut'
        ? cut(page, parts)
        : inList(page, parts, op);
  if (!done) return null;
  const now = done.holder as JsonObject;
  // Only these can leave a thing without its band or a band without its room; every other op was asked first.
  const isRisky = OWN_LISTS.has(parts[0] as string) && (parts.length < 3 || op.do === 'cut');
  return isRisky && !isWhole(now) ? null : { now, back: done.back };
}

/** Whether the four lists are lists of things with ids of their own, and everything in them has its place. */
function isWhole(page: JsonObject): boolean {
  return [...OWN_LISTS].every((name) => {
    const list = page[name];
    if (!Array.isArray(list) || !hasIds(list)) return false;
    return (
      new Set(list.map((one) => one.id)).size === list.length &&
      list.every((one) => hasHome(page, name, one))
    );
  });
}

/** What goes when this goes: a band's things, a room's bands. Each is an op of its own, so `back` brings each to its place. */
function withWhatItHolds(page: JsonObject, op: Op): Op[] {
  const parts = op.do === 'cut' ? partsOf(op.at) : [];
  const cutsOwn = parts.length === 2 && OWN_LISTS.has(parts[0] as string);
  const drop: Op =
    cutsOwn && op.do === 'cut'
      ? { do: 'drop', in: parts[0] as string, id: parts[1] as string }
      : op;
  if (drop.do !== 'drop') return [op];
  const held = (list: string, key: string, id: string): string[] =>
    listOf(page, list)
      .filter((one) => one[key] === id)
      .map((one) => one.id as string);
  const bandGoes = (id: string): Op[] => [
    ...held('things', 'band', id).map((thing): Op => ({ do: 'drop', in: 'things', id: thing })),
    { do: 'drop', in: 'bands', id },
  ];
  if (drop.in === 'bands') return bandGoes(drop.id);
  if (drop.in === 'rooms' && drop.id !== '') {
    return [...held('bands', 'room', drop.id).flatMap(bandGoes), drop];
  }
  return [drop];
}

const has = (page: JsonObject, list: string, id: Json | undefined): boolean =>
  listOf(page, list).some((one) => one.id === id);

/** Whether a thing's band, or a band's room, is there. */
function hasHome(page: JsonObject, list: string, one: Json): boolean {
  if (!isObject(one)) return false;
  if (list === 'things') return has(page, 'bands', one.band);
  if (list === 'bands') return one.room === '' || has(page, 'rooms', one.room);
  return true;
}

function set(page: JsonObject, parts: string[], value: Json): ReturnType<Alter> {
  const [list, id, field, screen, side] = parts as [string, ...(string | undefined)[]];
  const last = parts.at(-1) as string;
  let to = sorted(value);
  if (to === undefined) return null;
  if (list === 'things' && parts.length === 1 && Array.isArray(to)) to = to.map(cleanThing);
  if (list === 'things' && parts.length === 2) to = cleanThing(to);
  if ((list === 'things' || list === 'bands') && id !== undefined) {
    const home = list === 'things' ? 'band' : 'room';
    if (parts.length === 2 && !hasHome(page, list, to)) return null;
    if (parts.length === 3 && field === home && !hasHome(page, list, { [home]: to })) return null;
  }
  if (list === 'things' && field === 'at') {
    if (parts.length === 3) to = keepBothIn(to);
    if (screen !== undefined && side !== undefined && parts.length === 5) {
      // One side of a box is a change of the whole box, since pushing it back in can move the others.
      return into(page, parts.slice(0, 3), (at) => {
        const box = isObject(at) ? at[screen] : undefined;
        if (!isObject(at) || !isObject(box)) return null;
        const next = keepBothIn({ [screen]: put(box, side, to) }) as JsonObject;
        return {
          holder: put(at, screen, next[screen]),
          back: [{ do: 'set', at: pathOf(...parts.slice(0, 4)), to: box }],
        };
      });
    }
    if (parts.length === 4) to = (keepBothIn({ [last]: to }) as JsonObject)[last] as Json;
  }
  if (list === 'things' && parts.length === 3 && WHILE_HELD.has(last) && isEmpty(to)) {
    return cut(page, parts) ?? (has(page, 'things', id) ? { holder: page, back: [] } : null);
  }
  const path = pathOf(...parts);
  const alter: Alter = (holder) => {
    if (Array.isArray(holder)) {
      const place = placeIn(holder, last);
      if (place < 0) {
        const longer = [...holder, to];
        const plain = holder.length === 0 || !hasIds(holder);
        if (!plain || hasIds(longer) || last !== String(holder.length)) return null;
        return { holder: longer, back: [{ do: 'cut', at: path }] };
      }
      const old = holder[place] as Json;
      if (hasIds(holder) && !(isObject(to) && to.id === last)) return null;
      const next = swap(holder, place, to);
      // A plain list whose things all have ids now is no longer reached by numbers.
      const turned = hasIds(next) && !hasIds(holder);
      return {
        holder: next,
        back: [
          turned
            ? { do: 'set', at: pathOf(...parts.slice(0, -1)), to: holder }
            : { do: 'set', at: path, to: old },
        ],
      };
    }
    if (!isObject(holder) || (last === 'id' && Object.hasOwn(holder, 'id'))) return null;
    const old = holder[last];
    return {
      holder: put(holder, last, to),
      back: [old === undefined ? { do: 'cut', at: path } : { do: 'set', at: path, to: old }],
    };
  };
  if (list === 'things' && parts.length === 4 && WHILE_HELD.has(field as string)) {
    return into(page, parts.slice(0, 2), (thing) => {
      if (!isObject(thing)) return null;
      // Not `??`: a null there is a value somebody set, and the way back has to find it again.
      const held = thing[field as string];
      const done = alter(held === undefined ? {} : held);
      return done && { holder: put(thing, field as string, done.holder), back: done.back };
    });
  }
  return into(page, parts.slice(0, -1), alter);
}

function cut(page: JsonObject, parts: string[]): ReturnType<Alter> {
  const last = parts.at(-1) as string;
  const path = pathOf(...parts);
  const above = parts.slice(0, -1);
  const key = above.at(-1);
  // Inside a list that would be left empty, the list goes too, so the way in and the way out are the same.
  const goesWhenEmpty =
    key !== undefined && above.length > 1 && !(above[0] === 'lists' && above.length === 3);
  if (goesWhenEmpty) {
    const whole = into(page, above.slice(0, -1), (holder) => {
      const held = isObject(holder) ? own(holder, key) : undefined;
      if (!isObject(holder) || held === undefined) return null;
      const isLastOfList =
        Array.isArray(held) && held.length === 1 && hasIds(held) && held[0]?.id === last;
      if (isLastOfList) {
        const one = held[0] as JsonObject & { id: string };
        return {
          holder: put(holder, key, undefined),
          back: [{ do: 'add', in: pathOf(...above), one, after: null }],
        };
      }
      const isLastHeld =
        above[0] === 'things' &&
        above.length === 3 &&
        WHILE_HELD.has(key) &&
        isObject(held) &&
        Object.keys(held).length === 1 &&
        Object.hasOwn(held, last);
      return isLastHeld
        ? {
            holder: put(holder, key, undefined),
            back: [{ do: 'set', at: path, to: held[last] as Json }],
          }
        : null;
    });
    if (whole) return whole;
  }
  return into(page, above, (holder) => {
    if (Array.isArray(holder)) {
      const place = placeIn(holder, last);
      if (place < 0) return null;
      const without = holder.filter((_, i) => i !== place);
      if (!hasIds(holder)) {
        return { holder: without, back: [{ do: 'set', at: pathOf(...above), to: holder }] };
      }
      const one = holder[place] as JsonObject & { id: string };
      const after = place === 0 ? null : (holder[place - 1]?.id as string);
      return {
        holder: without,
        back: [{ do: 'add', in: pathOf(...above), one, after }],
      };
    }
    if (!isObject(holder) || !Object.hasOwn(holder, last) || last === 'id') return null;
    return {
      holder: put(holder, last, undefined),
      back: [{ do: 'set', at: path, to: holder[last] as Json }],
    };
  });
}

function inList(
  page: JsonObject,
  parts: string[],
  op: Extract<Op, { in: string }>,
): ReturnType<Alter> {
  const key = parts.at(-1) as string;
  const path = pathOf(...parts);
  return into(page, parts.slice(0, -1), (holder) => {
    const place = Array.isArray(holder) ? placeIn(holder, key) : -1;
    if (Array.isArray(holder) ? place < 0 : !isObject(holder)) return null;
    const list = Array.isArray(holder) ? holder[place] : own(holder as JsonObject, key);
    const write = (next: Json[]): Json =>
      Array.isArray(holder) ? swap(holder, place, next) : put(holder as JsonObject, key, next);
    if (op.do === 'add') {
      const one =
        parts.length === 1 && key === 'things' ? cleanThing(sorted(op.one)) : sorted(op.one);
      if (!isObject(one) || typeof one.id !== 'string' || one.id === '') return null;
      if (parts.length === 1 && !hasHome(page, key, one)) return null;
      if (list === undefined) {
        if (parts.length === 1 || (parts[0] === 'lists' && parts.length === 3)) return null;
        return {
          holder: write([one]),
          back: [{ do: 'cut', at: pathOf(...parts, one.id) }],
        };
      }
      if (!Array.isArray(list) || !hasIds(list) || list.some((other) => other.id === one.id)) {
        return null;
      }
      const after = list.findIndex((other) => other.id === op.after);
      const at = op.after === null ? 0 : after < 0 ? list.length : after + 1;
      return {
        holder: write(list.toSpliced(at, 0, one as JsonObject & { id: string })),
        back: [{ do: 'drop', in: path, id: one.id }],
      };
    }
    if (!Array.isArray(list) || !hasIds(list)) return null;
    const at = list.findIndex((one) => one.id === op.id);
    if (at < 0) return null;
    const one = list[at] as JsonObject & { id: string };
    const before = at === 0 ? null : (list[at - 1]?.id as string);
    const without = list.toSpliced(at, 1);
    if (op.do === 'drop') {
      return {
        holder: write(without),
        back: [{ do: 'add', in: path, one, after: before }],
      };
    }
    const after = op.after === null ? -1 : without.findIndex((other) => other.id === op.after);
    if (op.after !== null && after < 0) return null;
    return {
      holder: write(without.toSpliced(after + 1, 0, one)),
      back: [{ do: 'move', in: path, id: op.id, after: before }],
    };
  });
}
