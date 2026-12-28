import { clean } from './apply.ts';
import { isObject, type JsonObject, sorted } from './json.ts';
import { isOwn } from './limits.ts';
import { SHOWN_FACTS } from './own.ts';
import { partsOf } from './path.ts';
import type { Records } from './record.ts';
import { type From, fillIn, fromsIn, isFrom, pouredIn, takeFrom } from './resolve.ts';
import type { Facts, FileId, Json, Link, List, Op, Page, Thing } from './types.ts';
import { factsShown, recordOf } from './words.ts';

/**
 * The page as one link shows it. **What is switched off is not in the answer at all,** and neither is anything only it used: a list,
 * a single item, a fact, a file's id. The server calls this before anything else sees a page (HTML, data, text, pictures, the
 * list of files), so hiding happens in this one place.
 *
 * - Bands, things and rooms that are hidden for everybody (`hidden`) or on this link go. So does a band, or a room, that lost
 *   everything it held.
 * - A fact stays only while a thing that is shown shows it: `own/facts` by itself, any other thing by its value, written into it.
 * - A list stays only while a shown thing is filled from it, without the items that thing has switched off. Two things that show
 *   different parts of one list each get their own. A list's name is the owner's note and never leaves.
 * - Given the shelf, every list is poured into the things it fills and no list leaves at all: that is what a visitor gets, since an
 *   element may use only an item's name and its price is nobody's business then.
 */
export function shown(page: Page, link: Pick<Link, 'shows'>, shelf?: Records): Page {
  const hide = new Set(link.shows.hide);
  const open = link.shows.rooms;
  const isHidden = (one: { id: string; hidden?: true }) => one.hidden === true || hide.has(one.id);

  const openRooms = page.rooms.filter(
    (room) => !hide.has(room.id) && (open === null || open === undefined || open.includes(room.id)),
  );
  const inOpenRoom = (room: string) => room === '' || openRooms.some((one) => one.id === room);
  const openBands = page.bands.filter((band) => !isHidden(band) && inOpenRoom(band.room));
  const seen = page.things.filter(
    (thing) => !isHidden(thing) && openBands.some((band) => band.id === thing.band),
  );
  const bands = openBands.filter(
    (band) =>
      seen.some((thing) => thing.band === band.id) ||
      !page.things.some((thing) => thing.band === band.id),
  );
  const rooms = openRooms.filter(
    (room) =>
      bands.some((band) => band.room === room.id) ||
      !page.bands.some((band) => band.room === room.id),
  );

  const kept = new Set([...bands, ...seen, ...rooms].map((one) => one.id));
  const gone = new Set(
    [...page.bands, ...page.things, ...page.rooms]
      .map((one) => one.id)
      .filter((id) => !kept.has(id)),
  );

  const lists = new ListsOf(page, hide);
  const facts: Facts = {};
  const things = seen.map((thing) => {
    const items = hiddenItems(hide, thing.id);
    if (thing.is === 'own/facts') {
      const show = factsShown(thing).filter(
        (fact) => !items.has(fact) && !hide.has(`facts/${fact}`),
      );
      for (const fact of show) if (page.facts[fact] !== undefined) copy(facts, page.facts, fact);
      const off = SHOWN_FACTS.filter((fact) => !show.includes(fact));
      const look = {
        ...asObject(thing.look),
        ...Object.fromEntries(off.map((fact) => [fact, false])),
      };
      return without({ ...thing, look }, gone);
    }
    const record = recordOf(thing, shelf);
    const take = (from: From): Json | undefined => {
      if (isOff(hide, items, from)) return undefined;
      const isList = from.$from.startsWith('lists/') && partsOf(from.$from).length === 2;
      if (!isList) return fillIn(takeFrom(page, from) ?? null, () => undefined);
      if (shelf || isOwn(thing.is)) return takeFrom(page, from, record);
      return lists.use(from, items);
    };
    const fill = takeOut(pouredIn(thing.fill, record, take), items);
    return without({ ...thing, fill }, gone);
  });

  const { facts: _, lists: __, ...rest } = page;
  return clean({ ...rest, facts, lists: lists.kept(), rooms, bands, things });
}

/** Whether a link has switched off one item of a thing. For what isn't in the page itself, such as the people in `own/met`. */
export const hidesItem = (link: Pick<Link, 'shows'>, thing: string, item: string): boolean =>
  link.shows.hide.includes(`${thing}/${item}`);

const asObject = (value: Json): JsonObject => (isObject(value) ? value : {});

const hiddenItems = (hide: ReadonlySet<string>, thing: string): Set<string> =>
  new Set(
    [...hide]
      .filter((one) => one.startsWith(`${thing}/`))
      .map((one) => one.slice(thing.length + 1)),
  );

function copy<K extends keyof Facts>(to: Facts, from: Facts, fact: K) {
  to[fact] = from[fact];
}

/** Whether what a `$from` names is switched off: a fact everywhere, or the one item of a list it reads. */
function isOff(hide: ReadonlySet<string>, items: ReadonlySet<string>, from: From): boolean {
  const [root, name, , item] = partsOf(from.$from);
  if (root === 'facts') return hide.has(`facts/${name}`);
  return root === 'lists' && item !== undefined && (hide.has(`${name}`) || items.has(item));
}

/** The value without the items whose id is switched off, however deep they lie. */
function takeOut(value: Json, items: ReadonlySet<string>): Json {
  if (items.size === 0 || isFrom(value)) return value;
  if (Array.isArray(value)) {
    return value
      .filter((one) => !(isObject(one) && typeof one.id === 'string' && items.has(one.id)))
      .map((one) => takeOut(one, items));
  }
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, takeOut(one, items)]));
}

/** A thing that no longer points at anything that is gone. */
function without(thing: Thing, gone: ReadonlySet<string>): Thing {
  const drop = (value: Json): Json | undefined => {
    if (typeof value === 'string') return gone.has(value) ? undefined : value;
    if (Array.isArray(value)) return value.map(drop).filter((one) => one !== undefined);
    if (!isObject(value)) return value;
    const out: JsonObject = {};
    for (const [key, one] of Object.entries(value)) {
      const left = drop(one);
      if (left !== undefined) out[key] = left;
    }
    return out;
  };
  const { does, ...rest } = thing;
  const { open, ...other } = does ?? {};
  const leads = open !== undefined && !gone.has(open) ? { open } : {};
  return {
    ...rest,
    fill: drop(thing.fill) ?? {},
    look: drop(thing.look) ?? {},
    ...(does ? { does: { ...other, ...leads } } : {}),
  };
}

/** The lists shown things are still filled from: one copy for each different part of a list that somebody shows. */
class ListsOf {
  private readonly page: Page;
  private readonly hide: ReadonlySet<string>;
  private readonly used = new Map<string, List>();
  constructor(page: Page, hide: ReadonlySet<string>) {
    this.page = page;
    this.hide = hide;
  }

  use(from: From, items: ReadonlySet<string>): Json | undefined {
    const id = partsOf(from.$from)[1];
    const list = this.page.lists.find((one) => one.id === id);
    if (!list || this.hide.has(list.id)) return undefined;
    const left = list.items.filter((item) => !items.has(item.id));
    const key = `${list.id} ${left.map((item) => item.id).join(' ')}`;
    let part = this.used.get(key);
    if (!part) {
      const taken = new Set([...this.used.values()].map((one) => one.id));
      let own = list.id;
      for (let n = 1; taken.has(own); n++) {
        const next = `${list.id}x${n}`;
        if (!this.page.lists.some((one) => one.id === next)) own = next;
      }
      part = { id: own, name: '', items: left };
      this.used.set(key, part);
    }
    return { ...from, $from: `lists/${part.id}` };
  }

  kept(): List[] {
    return [...this.used.values()];
  }
}

/** Every file a page still names, in things, lists, grounds and facts. Only these are served with it. */
export function filesOf(page: Page): FileId[] {
  return idsIn(page, /^f_[A-Za-z0-9]{16}$/);
}

/** Every document of a core element a page still names. */
export function docsOf(page: Page): string[] {
  return idsIn(page, /^d_[A-Za-z0-9]{16}$/);
}

/** Every file and document these changes name. */
export function namedIn(ops: readonly Op[]): string[] {
  return idsIn(ops, /^[df]_[A-Za-z0-9]{16}$/);
}

function idsIn(value: unknown, sort: RegExp): string[] {
  const found = new Set<string>();
  const walk = (one: unknown) => {
    if (typeof one === 'string') {
      if (sort.test(one)) found.add(one);
    } else if (Array.isArray(one)) one.forEach(walk);
    else if (isObject(one)) Object.entries(one).flat().forEach(walk);
  };
  walk(value);
  return [...found].sort();
}

/**
 * Everything on a page that a link can switch off: its rooms, bands, things, and each item inside a thing as `thingId/itemId`. The
 * links screen draws its switches from this, and a new thing is known by it.
 */
export function parts(page: Page): string[] {
  const out = [...page.rooms, ...page.bands].map((one) => one.id);
  for (const thing of page.things) {
    out.push(thing.id);
    if (thing.is === 'own/facts') {
      out.push(
        ...factsShown(thing)
          .filter((f) => page.facts[f])
          .map((f) => `${thing.id}/${f}`),
      );
    }
    for (const item of itemIds(page, thing)) out.push(`${thing.id}/${item}`);
  }
  return out;
}

function itemIds(page: Page, thing: Thing): string[] {
  const out = new Set<string>();
  const walk = (value: Json) => {
    if (Array.isArray(value)) {
      for (const one of value) {
        if (isObject(one) && typeof one.id === 'string') out.add(one.id);
        walk(one);
      }
    } else if (isObject(value)) Object.values(value).forEach(walk);
  };
  walk(sorted(fillIn(thing.fill, (from) => takeFrom(page, from)) ?? {}));
  return [...out];
}

/** The lists a page's things are filled from, each with the things: "This list also shows in the board." */
export function usersOf(page: Page, list: string): string[] {
  return page.things
    .filter((thing) =>
      fromsIn(thing.fill).some((from) => {
        const [root, id] = partsOf(from.$from);
        return root === 'lists' && id === list;
      }),
    )
    .map((thing) => thing.id);
}
