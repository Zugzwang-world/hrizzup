import { at } from './apply.ts';
import type { Band, List, Page, Thing } from './page.ts';
import type { Shelf } from './shelf.ts';

/** What people call our own things, besides their names. */
const CALLED: Readonly<Record<string, string>> = {
  'own/title': 'title heading headline name',
  'own/words': 'words text paragraph line note about',
  'own/picture': 'picture photo photograph image',
  'own/pictures': 'pictures photos photographs images gallery album',
  'own/cut': 'cutout cut-out piece',
  'own/ink': 'drawing doodle sketch scribble',
  'own/link': 'link button',
  'own/links': 'links elsewhere socials',
  'own/list': 'list menu prices',
  'own/player': 'song film video track player music',
  'own/sound': 'sound recording voice',
  'own/facts': 'hours place address phone contact map opening times',
  'own/day': 'day diary entry',
  'own/met': 'people met meetings',
};
const SMALL = new Set([
  'the',
  'a',
  'an',
  'my',
  'your',
  'our',
  'their',
  'this',
  'that',
  'of',
  'and',
  'with',
  'to',
  'in',
  'on',
  'at',
]);
const wordsOf = (text: string) =>
  (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .match(/[\p{L}\p{N}-]+/gu) ?? []
  ).filter((word) => !SMALL.has(word));

const texts = (value: unknown, out: string[] = []): string[] => {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) for (const one of value) texts(one, out);
  else if (value && typeof value === 'object') {
    for (const [name, one] of Object.entries(value)) if (name !== 'id') texts(one, out);
  }
  return out;
};

/** The words a thing shows, as far as they stand on the page: its own, and the lists and names it is filled from. */
export function wordsIn(page: Page, thing: Thing): string {
  const from = [...JSON.stringify(thing.fill ?? {}).matchAll(/"\$from":"([^"]+)"/g)].map(
    ([, path]) => texts(at(page, path as string)).join(' '),
  );
  return [
    ...texts(thing.fill).filter((one) => !/^(f_|lists\/|facts\/|name$|line$)/.test(one)),
    ...from,
  ].join(' ');
}

/** Our own things when we speak of one: "the title", and of any: "a title". */
const SPOKEN: Readonly<Record<string, readonly [the: string, a: string]>> = {
  'own/title': ['the title', 'a title'],
  'own/words': ['the words', 'words'],
  'own/picture': ['the picture', 'a picture'],
  'own/pictures': ['the pictures', 'pictures'],
  'own/cut': ['the cut-out', 'a cut-out'],
  'own/ink': ['the drawing', 'a drawing'],
  'own/link': ['the link', 'a link'],
  'own/links': ['the links', 'links'],
  'own/list': ['the list', 'a list'],
  'own/player': ['the player', 'a player'],
  'own/sound': ['the recording', 'a recording'],
  'own/facts': ['the hours and place', 'hours and place'],
  'own/day': ['the day', 'a day'],
  'own/met': ['the people you met', 'the people you met'],
};

/** What a thing is called when we speak of it: "the title", "Eleven left". With `any`: "a title". */
export function nameOfThing(thing: Pick<Thing, 'is' | 'ver'>, shelf: Shelf, any = false): string {
  const spoken = Object.hasOwn(SPOKEN, thing.is) ? SPOKEN[thing.is] : undefined;
  if (spoken) return spoken[any ? 1 : 0];
  return (shelf.get(thing.is, thing.ver) ?? shelf.get(thing.is))?.name ?? 'a thing';
}

export type Found =
  | { readonly thing: Thing }
  | { readonly band: Band }
  | { readonly list: List }
  | { readonly room: Page['rooms'][number] };

/**
 * What somebody means: an id, or words such as "the menu", "the photo", "Bread". Ids first, then names, then what stands in
 * it. Two that fit equally well: the one that comes first on the page.
 */
export function whatIs(
  page: Page,
  shelf: Shelf,
  said: string,
  want: readonly ('thing' | 'band' | 'list' | 'room')[] = ['thing', 'band', 'list', 'room'],
): Found | undefined {
  const id = said.trim().replace(/^(things|bands|lists|rooms)\//, '');
  const thing = want.includes('thing') && page.things.find((one) => one.id === id);
  if (thing) return { thing };
  const band = want.includes('band') && page.bands.find((one) => one.id === id);
  if (band) return { band };
  const list = want.includes('list') && page.lists.find((one) => one.id === id);
  if (list) return { list };
  const room = want.includes('room') && page.rooms.find((one) => one.id === id || one.word === id);
  if (room) return { room };
  if (/^[tblr]_/.test(id)) return undefined;

  const asked = wordsOf(id);
  if (!asked.length) return undefined;
  let best: Found | undefined;
  let good = 0;
  const weigh = (found: Found, names: string, holds = '') => {
    const [a, b] = [new Set(wordsOf(names)), new Set(wordsOf(holds))];
    let score = 0;
    for (const word of asked) {
      const one = word.replace(/s$/, '');
      if (a.has(word)) score += 3;
      else if ([...a].some((w) => w.replace(/s$/, '') === one)) score += 2.6;
      else if (b.has(word)) score += 1.5;
    }
    score /= asked.length;
    if (score > good) [best, good] = [found, score];
  };
  if (want.includes('list')) for (const one of page.lists) weigh({ list: one }, one.name);
  if (want.includes('thing')) {
    for (const one of page.things) {
      const record = shelf.get(one.is, one.ver) ?? shelf.get(one.is);
      const lists = page.lists.filter((l) =>
        JSON.stringify(one.fill ?? {}).includes(`"lists/${l.id}"`),
      );
      const names = [
        CALLED[one.is] ?? '',
        record?.name ?? '',
        record?.kind ?? '',
        one.is.split('/')[1] ?? '',
        lists.length ? 'list menu' : '',
        ...lists.map((l) => l.name),
      ];
      weigh({ thing: one }, names.join(' '), wordsIn(page, one));
    }
  }
  if (want.includes('band')) {
    for (const one of page.bands) if (one.title) weigh({ band: one }, one.title);
  }
  if (want.includes('room'))
    for (const one of page.rooms) weigh({ room: one }, `${one.name} ${one.word}`);
  return good >= 1.2 ? best : undefined;
}

/** The first things on the page with their ids, for an answer that says what there is instead. */
export function whatThere(page: Page, shelf: Shelf, most = 6): string {
  if (!page.things.length) return 'nothing yet. Put something there first';
  return page.things
    .slice(0, most)
    .map((one) => `${one.id} (${nameOfThing(one, shelf)})`)
    .join(', ');
}
