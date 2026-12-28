import { isObject } from './json.ts';
import { isOwn } from './limits.ts';
import { ownRecords, SHOWN_FACTS, type ShownFact } from './own.ts';
import { byBand } from './place/bands.ts';
import type { ElementRecord, Records } from './record.ts';
import { resolve } from './resolve.ts';
import type { Json, Page, Thing } from './types.ts';

/** One piece of a page's words: where it stands, and what it says. `thing` is left out for a room's or a band's own title. */
export type Words = { room: string; band?: string; thing?: string; says: string };

/** Not words: ids of files, documents, rooms and things, colours, addresses, and the bare names of choices and days. */
const NOT_WORDS =
  /^(?:[fdrtbl]_[A-Za-z0-9]+|#[0-9a-fA-F]{6}|https?:\S+|data:\S+|\d{4}-\d{2}-\d{2})$/;
const NOT_READ = new Set(['id', 'link', 'to', 'size', 'show']);

/** Our own record, or the shelf's. */
export const recordOf = (
  thing: Pick<Thing, 'is' | 'ver'>,
  shelf?: Records,
): ElementRecord | undefined =>
  isOwn(thing.is)
    ? (ownRecords as { [is: string]: ElementRecord })[thing.is]
    : shelf?.get(thing.is, thing.ver);

/** What a person calls a thing in a sentence: "The board", "The words". */
export const nameOf = (thing: Pick<Thing, 'is' | 'ver'>, shelf?: Records): string =>
  recordOf(thing, shelf)?.name ?? 'This thing';

function textsIn(value: Json | undefined, key = ''): string[] {
  if (typeof value === 'string') {
    const says = value.trim();
    return says === '' || NOT_READ.has(key) || NOT_WORDS.test(says) ? [] : [says];
  }
  if (Array.isArray(value)) return value.flatMap((one) => textsIn(one, key));
  if (!isObject(value)) return [];
  return Object.entries(value).flatMap(([name, one]) => textsIn(one, name));
}

/** A path as a record writes it: `words/tag`, or `fill.tracks.*.name` as in a core element's own file. */
export const partsIn = (path: string): string[] => path.replace(/^fill\./, '').split(/[./]/);

/** What stands at `tracks.*.name`: every match. */
export function every(value: Json | undefined, parts: readonly string[]): Json[] {
  const [part, ...rest] = parts;
  if (value === undefined) return [];
  if (part === undefined) return [value];
  if (part === '*') return Array.isArray(value) ? value.flatMap((one) => every(one, rest)) : [];
  return isObject(value) && Object.hasOwn(value, part) ? every(value[part], rest) : [];
}

/** The words of one thing, in order: the ones its record names in `about`, or else every text in it. */
export function wordsOf(page: Page, thing: Thing, shelf?: Records): string[] {
  const record = recordOf(thing, shelf);
  if (thing.is === 'own/facts') return factWords(page, thing);
  const fill = resolve(page, thing, record);
  if (!record?.about) return textsIn(fill);
  return record.about.flatMap((path) => {
    return every(fill, partsIn(path)).flatMap((one) => textsIn(one));
  });
}

/** Where one thing leads: every address in it, each once. */
export function addressesOf(page: Page, thing: Thing, shelf?: Records): string[] {
  const inside = (value: Json | undefined): string[] => {
    if (typeof value === 'string')
      return /^(?:https:\/\/|mailto:|tel:)\S+$/.test(value) ? [value] : [];
    if (Array.isArray(value)) return value.flatMap(inside);
    return isObject(value) ? Object.values(value).flatMap(inside) : [];
  };
  const fill = resolve(page, thing, recordOf(thing, shelf));
  return [...new Set([...inside(fill), ...inside(thing.does?.open)])];
}

/** The facts an `own/facts` shows: all of them, without those its look switches off. */
export function factsShown(thing: Pick<Thing, 'look'>): ShownFact[] {
  const look = isObject(thing.look) ? thing.look : {};
  return SHOWN_FACTS.filter((fact) => look[fact] !== false);
}

function factWords(page: Page, thing: Thing): string[] {
  const { place, phone, mail, hours } = page.facts;
  const shows = (fact: ShownFact) => factsShown(thing).includes(fact);
  const { title } = isObject(thing.fill) ? thing.fill : {};
  const out: (string | undefined)[] = [typeof title === 'string' ? title : undefined];
  if (hours && shows('hours')) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    for (const [i, times] of hours.week.entries()) {
      const open = times.map(([from, to]) => `${from} to ${to}`).join(', ');
      out.push(`${days[i]}: ${open === '' ? 'closed' : open}`);
    }
    out.push(hours.note);
  }
  if (place && shows('place')) out.push(place.words);
  if (shows('phone')) out.push(phone);
  if (shows('mail')) out.push(mail);
  return out.filter((one) => one !== undefined && one !== '') as string[];
}

/**
 * All the words of a page in reading order, for the text form of a page and for an AI: its name and line, then each room. Hidden
 * bands and things are left out. Hand in the shelf so an element's own record says which of its words are read.
 */
export function words(page: Page, shelf?: Records): Words[] {
  const out: Words[] = [{ room: '', says: page.name }];
  if (page.line !== '') out.push({ room: '', says: page.line });
  for (const room of ['', ...page.rooms.map((one) => one.id)]) {
    const name = page.rooms.find((one) => one.id === room)?.name;
    if (name !== undefined) out.push({ room, says: name });
    for (const { band, things } of byBand(page, room)) {
      if (band.hidden) continue;
      if (band.title) out.push({ room, band: band.id, says: band.title });
      for (const thing of things) {
        if (thing.hidden) continue;
        for (const says of wordsOf(page, thing, shelf)) {
          out.push({ room, band: band.id, thing: thing.id, says });
        }
        if (thing.back?.words) {
          out.push({ room, band: band.id, thing: thing.id, says: thing.back.words });
        }
      }
    }
  }
  return out;
}
