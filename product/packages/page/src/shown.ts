import { keptBackIn, recipeOf } from '@hrizzup/shelf';
import { clean } from './apply.ts';
import { isEmpty } from './empty.ts';
import { isObject, type JsonObject } from './json.ts';
import { partsOf } from './path.ts';
import { itemsIn, PRICES, REACH, type Switches, showsOf } from './place/on.ts';
import { reachless } from './place/reach.ts';
import type { ElementRecord, Field, Fields, Records } from './record.ts';
import { fromsIn, isFrom, pouredIn, takeFrom } from './resolve.ts';
import { roomWord } from './room-word.ts';
import type { FileId, Json, Op, Page, Thing } from './types.ts';
import { factsShown, recordOf } from './words.ts';

declare const isShown: unique symbol;
/**
 * A page after `shown`: nothing in it was switched off. Whatever draws, writes, prints or reads a page for somebody else takes only
 * this, so the compiler finds whoever hands on a whole page by mistake.
 */
export type Shown = Page & { readonly [isShown]: true };

/**
 * The page as one link shows it. **What is switched off is not in the answer at all,** and neither is anything only it used: a list, a
 * fact, a file's id, a way to a room that is gone. The server calls this before anything else sees a page (HTML, data, text, pictures,
 * the list of files), so hiding happens in this one place. Which keys are off is `isOn`'s to say (`place/on.ts`).
 *
 * - What is off leaves facts and lists first, and only then are they poured into the things they fill: an element that takes five
 *   lines gets the next five, and one switch takes a number from everywhere it stands.
 * - A thing without what it needs goes, and one whose lines are all off. So does a band, then a room, that lost everything it held.
 * - No list leaves with the page, and a fact only while an `own/facts` shows it. Their names and the rest are the owner's notes.
 * - A gift's words stay with the two it is between: only who gave it can be switched on. Nor does a thing say which page or remix it
 *   came from, or hold a field its record doesn't name: what nothing draws doesn't leave.
 * - A number, a mail or a street that is off is taken out of every text it was typed into as well (`place/reach.ts`).
 */
export function shown(page: Page, link: Switches, shelf: Records): Shown {
  const off = new Set(showsOf(link, page));
  const isOn = (one: { id: string; hidden?: true }) => one.hidden !== true && !off.has(one.id);
  const { phone, mail, place } = page.facts;
  const say = reachless({
    all: off.has(REACH),
    facts: {
      ...(phone && off.has('facts/phone') ? { phone } : {}),
      ...(mail && off.has('facts/mail') ? { mail } : {}),
      ...(place && off.has('facts/place') ? { place } : {}),
    },
  });
  const left = said(withoutOff(page, off), say);

  const openRooms = new Set(['', ...page.rooms.filter(isOn).map((room) => room.id)]);
  const openBands = left.bands.filter((band) => isOn(band) && openRooms.has(band.room));
  let things = page.things
    .filter((one) => isOn(one) && openBands.some((band) => band.id === one.band))
    .filter((one) => !lostItsLines(page, one, off))
    .flatMap((one) => {
      const record = recordOf(one, shelf);
      return record ? [poured(left, one, off, record, say)] : [];
    });

  // What goes can take something else with it: a button to a room, the band it stood in, that band's room.
  for (;;) {
    const bands = openBands.filter((band) => isHeld(band.id, things, page.things));
    const rooms = left.rooms.filter(
      (room) =>
        openRooms.has(room.id) &&
        (bands.some((band) => band.room === room.id) ||
          !page.bands.some((band) => band.room === room.id)),
    );
    const here = new Set([...rooms, ...bands, ...things].map((one) => one.id));
    const gone = new Set(
      [...page.rooms, ...page.bands, ...page.things]
        .map((one) => one.id)
        .filter((id) => !here.has(id)),
    );
    const next = things
      .map((one) => pointingOnlyAt(one, gone))
      .filter((one) => !isEmpty(left, one, shelf));
    if (next.length === things.length) {
      const { gift, ...rest } = left;
      return clean({
        ...rest,
        ...(gift && !off.has('gift')
          ? { gift: { to: left.name, from: say(gift.from) ?? '' } }
          : {}),
        facts: factsOf(left, next),
        lists: [],
        rooms,
        bands,
        things: next,
      }) as Shown;
    }
    things = next;
  }
}

const isHeld = (band: string, things: readonly Thing[], before: readonly Thing[]) =>
  things.some((one) => one.band === band) || !before.some((one) => one.band === band);

/** The page without the facts, links and items that are off, so nothing can be filled from them. */
function withoutOff(page: Page, off: ReadonlySet<string>): Page {
  const { links, ...others } = page.facts;
  const facts = Object.fromEntries(
    Object.entries(others).filter(([fact]) => !off.has(`facts/${fact}`)),
  );
  return {
    ...page,
    facts: {
      ...facts,
      ...(links ? { links: links.filter((one) => !off.has(`links/${one.id}`)) } : {}),
    },
    lists: page.lists.map((list) => ({
      ...list,
      items: list.items
        .filter((item) => !off.has(`${list.id}/${item.id}`))
        .map(({ price, ...item }) => ({
          ...item,
          ...(price && !off.has(PRICES) ? { price } : {}),
        })),
    })),
  };
}

/** Whether all of a thing's lines are switched off, so that nothing of it is left to see. */
function lostItsLines(page: Page, thing: Thing, off: ReadonlySet<string>): boolean {
  const lines = itemsIn(page, thing.fill, thing.id);
  return lines.length > 0 && lines.every(({ key }) => off.has(key));
}

/** A thing with everything it is filled from written into it, and without what is off in it alone or what nothing draws. */
function poured(
  left: Page,
  thing: Thing,
  off: ReadonlySet<string>,
  record: ElementRecord,
  say: Say,
): Thing {
  const kept = new Set([
    ...(off.has(PRICES) ? keptBackIn(record, 'prices') : []),
    ...(off.has(REACH) ? keptBackIn(record, 'reach') : []),
  ]);
  const isGone = (one: Json) =>
    isObject(one) && typeof one.id === 'string' && off.has(`${thing.id}/${one.id}`);
  const tidy = (value: Json, at: string): Json | undefined => {
    if (kept.has(at)) return undefined;
    if (typeof value === 'string') return say(value) ?? undefined;
    if (Array.isArray(value)) {
      return value.flatMap((one) => {
        const next = isGone(one) ? undefined : tidy(one, `${at}/*`);
        if (next === undefined) return [];
        // A line that leads nowhere any more says nothing by itself.
        return isObject(one) && isObject(next) && one.to && !next.to ? [] : [next];
      });
    }
    if (!isObject(value)) return value;
    const out: JsonObject = {};
    for (const [key, one] of Object.entries(value)) {
      const next = key === 'id' ? one : tidy(one, at === '' ? key : `${at}/${key}`);
      if (next !== undefined) out[key] = next;
    }
    return out;
  };

  /** Where a `$from` stands: what it names has to fit there, unless a recipe makes it fit. */
  const places = new Map<unknown, Field>();
  const typed = named(thing.fill, record.fill, places);
  const full = pouredIn(typed, record, (one) => {
    const value = takeFrom(left, one, record);
    const field = places.get(one);
    if (value === undefined || (one.as !== undefined && recipeOf(record, one.as))) return value;
    return field && fitted(value, field, places);
  });
  const { from, does, back: _, ...rest } = thing;
  const by = from?.by === undefined ? null : say(from.by);
  const open = does?.open === undefined ? null : say(does.open);
  return {
    ...rest,
    ...(by === null ? {} : { from: { by } }),
    ...(does ? { does: { ...does, open: open ?? undefined } } : {}),
    fill: tidy(full, '') ?? {},
    look: named(thing.look, record.look, places),
  };
}

/**
 * Only the fields a record names. Our own things keep the rest in the draft, for when they are changed back into what they were, and
 * nobody sees there what a visitor would be sent with it.
 */
function named(value: Json, fields: Fields, places: Map<unknown, Field>): Json {
  if (!isObject(value) || isFrom(value)) return value;
  const out: JsonObject = {};
  for (const [name, one] of Object.entries(value)) {
    const field = Object.hasOwn(fields, name) ? fields[name] : undefined;
    const next = field ? fitted(one, field, places) : name === 'id' ? one : undefined;
    if (next !== undefined) out[name] = next;
  }
  return out;
}

/** A value as one field can hold it: a list its lines, a group its fields, any other no more than one value. */
function fitted(value: Json, field: Field, places: Map<unknown, Field>): Json | undefined {
  if (isFrom(value)) {
    places.set(value, field);
    return value;
  }
  if (field.kind === 'list') {
    if (!Array.isArray(value)) return undefined;
    return value.flatMap((one) => fitted(one, field.of, places) ?? []);
  }
  if (field.kind === 'group')
    return isObject(value) ? named(value, field.fields, places) : undefined;
  return typeof value === 'object' ? undefined : value;
}

/** What is left of a text when the ways to reach somebody that are off are out of it; `null` when that is nothing. */
type Say = (text: string) => string | null;

/** The page's own words, each as `say` leaves it. */
function said(page: Page, say: Say): Page {
  const { hours, place } = page.facts;
  const note = hours?.note === undefined ? null : say(hours.note);
  return {
    ...page,
    name: say(page.name) ?? '',
    line: say(page.line) ?? '',
    facts: {
      ...page.facts,
      ...(hours ? { hours: { ...hours, note: note ?? undefined } } : {}),
      ...(place ? { place: { ...place, words: say(place.words) ?? '' } } : {}),
    },
    rooms: roomsSaid(page.rooms, say),
    bands: page.bands.map((band) =>
      band.title === undefined ? band : { ...band, title: say(band.title) ?? undefined },
    ),
  } as Page;
}

/** The further pages as `say` leaves their names. An address was made from its name, so it changes when its name does. */
function roomsSaid(rooms: Page['rooms'], say: Say): Page['rooms'] {
  const taken = rooms.map((room) => room.word);
  return rooms.map((room, i) => {
    const name = say(room.name);
    if (name === room.name && say(room.word) === room.word) return room;
    const word = roomWord(name ?? `Page ${i + 2}`, taken);
    taken.push(word);
    return { ...room, word, name: name ?? `Page ${i + 2}` };
  });
}

/** The facts that some `own/facts` still shows. Of a place it draws the words and the map: its city and country are for its owner. */
function factsOf(left: Page, things: readonly Thing[]): Page['facts'] {
  const seen = new Set<string>(
    things.filter((one) => one.is === 'own/facts').flatMap((one) => factsShown(one)),
  );
  const { place, ...facts } = Object.fromEntries(
    Object.entries(left.facts).filter(([fact]) => seen.has(fact)),
  ) as Page['facts'];
  if (!place) return facts;
  const { words, map } = place;
  return { ...facts, place: { words, ...(map === undefined ? {} : { map }) } };
}

/** A thing that no longer points at anything that is gone. */
function pointingOnlyAt(thing: Thing, gone: ReadonlySet<string>): Thing {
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
