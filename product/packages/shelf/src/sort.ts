import type { PourItem } from './pour.ts';
import type { Sort } from './types.ts';

/**
 * What a person's list is about, guessed in plain code: from what most of its lines hold, then from what it is called. A guess that
 * isn't clear is none, and then only an element that takes any list is offered.
 */

const MUSIC =
  /^https?:\/\/(?:[\w-]+\.)*(?:spotify\.com|spotify\.link|soundcloud\.com|bandcamp\.com|music\.apple\.com|music\.youtube\.com|tidal\.com|deezer\.com|mixcloud\.com|audiomack\.com)(?:[/?#]|$)/i;

/** Every word a list may be called by, in the order they are looked for. */
const CALLED: readonly (readonly [Sort, readonly string[]])[] = [
  ['songs', ['songs?', 'tracks?', '(?:set|track|play)[ -]?lists?', 'tunes?']],
  [
    'wanted',
    ['wanted', 'missing', 'needed', 'wish[ -]?list', 'still to', '^to[ -]?do', 'looking for'],
  ],
  ['people', ['team', 'band', 'family', 'members?', 'people', 'friends', 'crew', 'staff', 'choir']],
  ['places', ['trips?', 'stops?', 'routes?', 'places?', 'travels', 'journeys?']],
  ['loves', ['books?', 'films?', 'movies?', 'i love', 'we love', 'loves', 'favou?rites?']],
  ['works', ['works?', 'projects?', 'made', 'portfolio']],
  ['words', ['words?', 'sayings?', 'quotes?', 'proverbs?']],
];

/**
 * "Family recipes" are recipes and "Band merch" is merch: a word names the list only at its end, or before a mark, a number or a
 * little word ("Songs for rain", "Stops: summer", "Trips 2027"). What is wanted or missing says so anywhere.
 */
const AFTER =
  "(?=\\s*(?:$|[^\\p{L}\\s'’-]|(?:of|in|from|for|at|on|we|i|you|that|to|with|by|and|or|so)\\b))";
const NAMES = CALLED.map(
  ([sort, words]) =>
    [
      sort,
      new RegExp(
        `(?<![\\p{L}\\d])(?:${words.join('|')})(?!\\p{L})${sort === 'wanted' ? '' : AFTER}`,
        'iu',
      ),
    ] as const,
);

const MONTH =
  '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const NUMBER = '(?:3[01]|[12]\\d|0?[1-9])';
/** A day or a date: "every Sunday", "Fri 14", "12 March", "May 3rd", "12.10.", "2027-10-12". A year or an hour alone is neither. */
const DAY = new RegExp(
  [
    '\\b(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:days?)?\\b',
    '\\b(?:today|tonight|tomorrow|weekends?|weekdays)\\b',
    `\\b${NUMBER}(?:st|nd|rd|th)?\\.?(?: of)? ${MONTH}\\b`,
    `\\b${MONTH}\\.? ${NUMBER}(?:st|nd|rd|th)?\\b(?!\\d)`,
    '\\b\\d{4}-\\d{2}-\\d{2}\\b',
    `(?<![\\d.])${NUMBER}\\.(?:1[0-2]|0?[1-9])\\.`,
    `(?<![\\d/])${NUMBER}/${NUMBER}(?:/\\d{2,4})?(?![\\d/])`,
  ].join('|'),
  'i',
);

export function sortOf(list: {
  readonly name: string;
  readonly items: readonly PourItem[];
}): Sort | undefined {
  const { name, items } = list;
  const most = (has: (item: PourItem) => unknown) =>
    items.filter((item) => has(item)).length > items.length / 2;
  const called = NAMES.find(([, words]) => words.test(name))?.[0];
  if (called === 'songs' || most((item) => item.sound || MUSIC.test(item.link ?? '')))
    return 'songs';
  if (most((item) => item.price)) return 'sale';
  if (most((item) => DAY.test(item.when ?? ''))) return 'days';
  return called;
}
