import type { Json, Look } from '@hrizzup/page';
import type { Chance } from './chance.ts';

/**
 * How a core element is dressed for the page it stands on. Its colours follow the page by themselves; its letters are the page's kind
 * of letters, and its surfaces are one of a few that go with a light page or a dark one. All of it is the person's to change.
 */
type Text = Look['text'];
type Letters = { readonly [text in Text]: string };
type Dress = {
  letters?: Letters;
  /** One of each, by chance. */
  day: { readonly [name: string]: readonly Json[] };
  night?: { readonly [name: string]: readonly Json[] };
};

export const DRESSES: { readonly [key: string]: Dress } = {
  'core/lookbook': {
    letters: {
      grotesk: 'wide',
      round: 'wide',
      narrow: 'narrow',
      slab: 'narrow',
      serif: 'didone',
      news: 'didone',
      mono: 'typed',
      typewriter: 'typed',
    },
    day: { border: ['none', 'thin', 'wide', 'foot'], finish: ['matt', 'gloss'] },
    night: { border: ['none', 'thin'], floor: ['mirror', 'shadow'] },
  },
  'core/photostory': {
    letters: {
      grotesk: 'plain',
      round: 'plain',
      narrow: 'plain',
      slab: 'plain',
      serif: 'book',
      news: 'book',
      mono: 'typed',
      typewriter: 'typed',
    },
    day: {
      style: ['wall', 'wall', 'page', 'book'],
      edge: ['none', 'white'],
      sheet: ['paper', 'film'],
      room: ['normal', 'wide'],
    },
    night: {
      style: ['wall', 'slides', 'book', 'page'],
      edge: ['none', 'black'],
      room: ['normal', 'tight'],
    },
  },
  'core/window': {
    letters: {
      grotesk: 'quiet',
      round: 'script',
      narrow: 'narrow',
      slab: 'fat',
      serif: 'fat',
      news: 'fat',
      mono: 'narrow',
      typewriter: 'brush',
    },
    day: { wall: ['plaster', 'boards', 'tiles'], wood: ['light', 'dark'], lamp: ['always'] },
    night: { wall: ['boards', 'plaster'], wood: ['dark', 'slate'], lamp: ['always'] },
  },
  'core/shelf': {
    day: {
      board: ['oak', 'pine', 'white', 'ply', 'walnut'],
      bare: ['cloth', 'cloth', 'paper'],
      jackets: ['own', 'own', 'page'],
      hand: ['again', 'annie', 'dawning', 'nextdoor'],
    },
    night: {
      board: ['walnut', 'steel', 'oak'],
      bare: ['cloth', 'cloth', 'paper'],
      jackets: ['own', 'own', 'page'],
      hand: ['again', 'annie', 'dawning', 'nextdoor'],
    },
  },
};

export function dressed(
  key: string,
  { text, light }: Pick<Look, 'text' | 'light'>,
  chance: Chance,
): { [name: string]: Json } {
  const dress = DRESSES[key];
  if (!dress) return {};
  const surfaces = light === 'night' ? (dress.night ?? dress.day) : dress.day;
  return {
    ...(dress.letters ? { letters: dress.letters[text] } : {}),
    ...Object.fromEntries(
      Object.entries(surfaces).flatMap(([name, some]) => {
        const one = chance.one(some);
        return one === undefined ? [] : [[name, one]];
      }),
    ),
  };
}
