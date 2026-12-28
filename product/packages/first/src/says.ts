import type { Json } from '@hrizzup/page';
import type { Said, Stuff, Want } from './stuff.ts';

/**
 * What an element holds when it is neither a list nor photographs: somebody's own words, or next to nothing, such as their name or
 * what they want from their page. An element that would hold none of it isn't put on a page: a visitor wouldn't see it.
 */
export type Fill = { [name: string]: Json };
type Line = { name: string; note?: string };
/** By one of the element's recipes, or written for this one element. */
export type Poured = { as: string; lines: Line[] } | { fill: (id: () => string) => Fill };

/** The typefaces inside the elements hold the letters of Europe. A name with others stands on the page itself, where every letter is there. */
export const signs = (name: string) =>
  [...name].every((letter) => letter < '\u0250' || (letter >= '\u2010' && letter <= '\u2027'));

const bare = (sentence: string) => sentence.replace(/[.]$/, '');

type Says = { as: string; grave?: true; lines: (said: Said) => Line[] | false };
/**
 * The elements in which somebody's own words look meant, each looked at with six people's words in it: a letter, a sampler in cross
 * stitch, a cutting, a leaflet, a booklet, a notice. A text that wouldn't fit whole doesn't go in.
 */
const SAYS: { readonly [key: string]: Says } = {
  'small/sunday-letter': {
    as: 'letters',
    grave: true,
    lines: ({ all }) => all.length >= 60 && all.length <= 900 && [{ name: '', note: all }],
  },
  'small/the-sampler': {
    as: 'list',
    lines: ({ each, lines }) =>
      !lines &&
      each.length <= 3 &&
      each.every((one) => one.length <= 44) &&
      each.map((one) => ({ name: bare(one) })),
  },
  'small/on-the-spike': {
    as: 'cuttings',
    lines: ({ first, rest, lines }) =>
      !lines && first.length <= 70 && rest.length <= 220 && [{ name: bare(first), note: rest }],
  },
  'small/take-one': {
    as: 'plain',
    lines: ({ first, rest, lines }) =>
      !lines && first.length <= 60 && rest.length > 0 && [{ name: bare(first), note: rest }],
  },
  'small/fold-it-yourself': {
    as: 'list',
    lines: ({ each, lines }) =>
      !lines &&
      each.length >= 3 &&
      each.length <= 7 &&
      each.every((one) => one.length <= 140) &&
      each.map((one) => ({ name: '', note: one })),
  },
};
/** A notice with strips to tear off, headed by their short first sentence, or by their name. */
function notice({ words, answers: { name } }: Stuff): Poured | null {
  if (!words || words.lines) return null;
  const { all, first, rest } = words;
  const headed = rest !== '' && bare(first).length <= 40;
  const text = headed ? rest : all;
  if (text.length > 110 || (!headed && (name.length > 24 || !signs(name)))) return null;
  const head = headed ? bare(first).toUpperCase() : { $from: 'name' };
  return {
    fill: (id) => ({
      notes: [{ id: id(), head, text, count: 8, taken: 0, strip: 'say hello', phone: '' }],
    }),
  };
}

/** Somebody's words in this element, and nowhere else on the page. */
export function saysIn(key: string, stuff: Stuff): Poured | null {
  const { words, grave, answers } = stuff;
  // what somebody writes for somebody else is said by the page itself, not signed by who gets it
  if (!words || answers.gift) return null;
  if (key === 'small/tear-one-off') return grave ? null : notice(stuff);
  const how = SAYS[key];
  if (!how || (grave && !how.grave)) return null;
  const lines = how.lines(words);
  return lines && lines.length > 0 ? { as: how.as, lines } : null;
}

/** What somebody wants from their page, as it stands on a board by the way in: said to whoever comes, and nothing more than they said. */
const BOARD: { readonly [want in Want]?: readonly [what: string, state: string] } = {
  sell: ['VISITORS', 'WELCOME'],
  meet: ['NEW PEOPLE', 'WELCOME'],
  work: ['NEW WORK', 'YES PLEASE'],
  write: ['MESSAGES', 'YES PLEASE'],
  teach: ['QUESTIONS', 'ASK AWAY'],
  show: ['THE WORK', 'ON SHOW'],
  tell: ['THE STORY', 'THIS WAY'],
  news: ['WHAT’S ON', 'HERE FIRST'],
  play: ['FUN', 'ALLOWED'],
};

/** The same on a plate of doorbells, and on cards that say what to ask about. */
const RINGS: { readonly [want in Want]?: readonly [bell: string, card: string] } = {
  work: ['New work', 'New work'],
  sell: ['Orders and visits', 'Coming by'],
  meet: ['New people', 'Meeting up'],
  write: ['Letters', 'Anything at all'],
  teach: ['Questions', 'What I know'],
  show: ['About the work', 'How it is made'],
  tell: ['The story', 'How it all began'],
  news: ['What’s on', 'What’s on'],
  play: ['Just for fun', 'Something silly'],
};
const wished = <T>({ wants, answers }: Stuff, says: { readonly [want in Want]?: T }): T[] => {
  if (answers.gift) return [];
  return [...wants].map((want) => says[want]).filter((one) => one !== undefined);
};

/** The same as the floors of a lift, the trains on a board or the pages of a screen: one of them would be no choice. */
function names(stuff: Stuff, as: string): Poured | null {
  const some = wished(stuff, RINGS).map(([bell]) => ({ name: bell }));
  return some.length > 1 ? { as, lines: some } : null;
}

/**
 * What needs next to nothing. Their name on one pair of boots by the door; what they want on a board; their own sentences as notes in
 * a jar under the ice, for whoever pulls the line. Nothing of it is taken from the page, where their words still stand to be read.
 */
const BARE: { readonly [key: string]: (stuff: Stuff) => Poured | null } = {
  'small/whos-home': ({ answers: { name } }) =>
    signs(name) && name.length <= 28
      ? { fill: (id) => ({ people: [{ id: id(), name: { $from: 'name' } }] }) }
      : null,
  'small/current-conditions': (stuff) => {
    const colours = ['yellow', 'green', 'white'];
    const rows = wished(stuff, BOARD).map((row) => ({ what: row[0], state: row[1] }));
    if (rows.length === 0) return null;
    return {
      fill: (id) => ({
        signs: rows.map((row, at) => ({ id: id(), ...row, colour: colours[at % 3] as string })),
      }),
    };
  },
  'small/bell-plate': (stuff) => {
    const bells = wished(stuff, RINGS).map(([bell]) => bell);
    return bells.length > 0
      ? { as: 'bells', lines: [...bells, 'Just saying hello'].map((name) => ({ name })) }
      : null;
  },
  'small/dear-manager': (stuff) => {
    const cards = wished(stuff, RINGS).map(([, card]) => ({ name: card }));
    return cards.length > 1 ? { as: 'cards', lines: cards } : null;
  },
  'small/the-lift': (stuff) => names(stuff, 'floors'),
  'small/departures': (stuff) => names(stuff, 'trains'),
  'small/page-301': (stuff) => names(stuff, 'pages'),
  'small/we-never-caught-a-fish': ({ words, answers }) => {
    if (!words || answers.gift || words.lines || words.each.length < 2) return null;
    const notes = words.each.filter((one) => one.length <= 160);
    return { as: 'answers', lines: notes.map((note) => ({ name: '', note })) };
  },
};

/** What goes into an element that needs next to nothing: something, nothing because it needs nothing, or null: it would be empty. */
export function bareIn(key: string, stuff: Stuff): Poured | undefined | null {
  return BARE[key]?.(stuff);
}
