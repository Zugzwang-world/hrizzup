import { clean } from './apply.ts';
import type { Kind, Look, Page } from './types.ts';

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
