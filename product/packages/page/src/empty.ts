import { clean } from './apply.ts';
import type { Records } from './record.ts';
import { resolve } from './resolve.ts';
import type { Json, Kind, Look, Page, Thing } from './types.ts';
import { every, factsShown, partsIn, recordOf } from './words.ts';

/** How a page looks before anybody has chosen anything: ordinary type on a plain ground. */
export const PLAIN_LOOK: Look = {
  ground: { sort: 'plain' },
  colours: ['#ffffff', '#ffffff', '#161616', '#161616', '#5c5c5c'],
  light: 'day',
  letters: { way: 'plain', set: 'plain' },
  hand: 'plain',
  text: 'grotesk',
  tie: 'bare',
  // The middle of each dial is where the page's maker left it.
  dials: { night: 50, messy: 50, loud: 50, worn: 50 },
};

/** A page with a name and nothing on it yet. */
export function emptyPage(kind: Kind, name: string): Page {
  return clean({
    v: 2,
    kind,
    name,
    line: '',
    facts: {},
    lists: [],
    look: PLAIN_LOOK,
    rooms: [],
    bands: [],
    things: [],
    open: false,
  });
}

const holdsNothing = (value: Json | undefined): boolean =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0);

/** Whether a thing is still without what it needs to look finished. */
export function isEmpty(page: Page, thing: Thing, shelf: Records): boolean {
  if (thing.is === 'own/facts') {
    return !factsShown(thing).some((fact) => page.facts[fact] !== undefined);
  }
  const record = recordOf(thing, shelf);
  if (!record?.starts?.length) return false;
  const fill = resolve(page, thing, record);
  // "titles|items": either of them is enough
  return record.starts.some((either) =>
    either.split('|').every((path) => every(fill, partsIn(path)).every(holdsNothing)),
  );
}

/** The page as it can be published: without the things that are still empty. */
export function withoutEmpty(page: Page, shelf: Records): Page {
  return { ...page, things: page.things.filter((thing) => !isEmpty(page, thing, shelf)) };
}
