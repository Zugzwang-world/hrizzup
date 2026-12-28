import type { Band, Thing } from '../types.ts';

/**
 * Which things of a band stand in one column together.
 *
 * In a band that lies side by side, words that follow each other belong together: a title, a paragraph and a link beside a
 * photograph are one column and the photograph is the other. Everybody who writes a page (a finger, the first-page maker, a move,
 * a person's own AI) puts plain things in reading order and gets a proper layout; nobody has to nest anything.
 */

/** The page's own things that are read rather than looked at. */
const WORDY = new Set([
  'own/title',
  'own/words',
  'own/link',
  'own/links',
  'own/facts',
  'own/list',
  'own/day',
]);

export const isWordy = (thing: Pick<Thing, 'is'>): boolean => WORDY.has(thing.is);

/**
 * The columns' contents, in reading order. In a band where one thing fills the screen, all its words stand over it together. When the things need no more columns than there are, each has its own; otherwise words join
 * the words before them, and a title after other words begins a new column.
 */
export function cells(band: Pick<Band, 'way' | 'wide'>, things: readonly Thing[]): Thing[][] {
  if (band.way === 'full') {
    const words = things.filter(isWordy);
    return [
      ...things.filter((thing) => !isWordy(thing)).map((thing) => [thing]),
      ...(words.length > 0 ? [words] : []),
    ];
  }
  const columns = band.wide ?? 2;
  const needs = things.reduce((all, thing) => all + (thing.span ?? 1), 0);
  if (band.way !== 'side' || needs <= columns) return things.map((thing) => [thing]);
  const found: Thing[][] = [];
  for (const thing of things) {
    const open = found.at(-1);
    const last = open?.at(-1);
    const joins =
      open && last && isWordy(last) && isWordy(thing) && !thing.span && thing.is !== 'own/title';
    if (joins) open.push(thing);
    else found.push([thing]);
  }
  return found.length === 1 ? columnsOfWords(things, columns) : found;
}

/** Nothing but words, side by side: the title has the first column, and what follows is shared out over the others in its order. */
function columnsOfWords(things: readonly Thing[], columns: number): Thing[][] {
  const titled = things[0]?.is === 'own/title';
  const rest = titled ? things.slice(1) : things;
  const room = titled ? columns - 1 : columns;
  const each = Math.ceil(rest.length / room);
  const shared = Array.from({ length: room }, (_, at) => rest.slice(at * each, (at + 1) * each));
  return [...(titled ? [things.slice(0, 1)] : []), ...shared].filter((one) => one.length > 0);
}
