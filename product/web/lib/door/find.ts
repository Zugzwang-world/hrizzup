import { type Card, cardFor, order } from '@hrizzup/brain';
import { filesOf, OWN, type Page, type Records } from '@hrizzup/page';
import type { Look } from '@hrizzup/shelf';
import { shelf as cards } from '@hrizzup/shelf/all';
import type { PageRow } from '../studio/store.ts';
import { plain, shelfLine } from './told.ts';
import { forBrain } from './work.ts';

/** What the shelf's own words are, so an AI is told those it may use. */
const known = (kind: 'job' | 'mood' | 'colour' | 'loud') =>
  [...new Set(cards.cards.flatMap((one) => one[kind] ?? []))].sort();
export const SHELF_WORDS = {
  job: known('job'),
  mood: known('mood'),
  colour: known('colour'),
  loud: known('loud'),
};
export const TAKES = ['list', 'picture', 'pictures', 'text', 'links', 'cut', 'sound'];
const FOUND_MOST = 10;
/** Words that say nothing about who it is for. */
const LITTLE = new Set(
  'a an and at by for from has have in is it my of on or our page some someone something that the their this to who with'.split(
    ' ',
  ),
);
/** Whether a card is about one of these: a word that begins like it, or, when it is as short as "dj", that word itself. */
const about = (wanted: readonly string[]) => {
  const like = wanted.map((one) => {
    const word = one.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(
      `(?<![\\p{L}\\p{N}])${word}${one.length > 3 ? '' : 's?(?![\\p{L}\\p{N}])'}`,
      'iu',
    );
  });
  return ({ does, says, suits = [], goes = [], bound = [] }: (typeof cards.cards)[number]) => {
    const text = [does, says, ...suits, ...goes, ...bound].join(' ');
    return like.some((one) => one.test(text));
  };
};

/** In the order that suits this page: what it doesn't have yet, close to its life and mood. */
function ordered(keys: readonly string[], page: Page, shelf: Records): string[] {
  const known = keys.map((key) => cardFor(key)).filter((one): one is Card => one !== undefined);
  const best = order(known, page, forBrain(shelf)).map((one) => one.id);
  return [...best, ...keys.filter((key) => !best.includes(key))];
}

export function findText(
  page: Page,
  shelf: Records,
  asked: { readonly [name: string]: unknown },
): { lines: string[]; count: number } {
  const said = (name: string) =>
    typeof asked[name] === 'string' ? asked[name].trim().toLowerCase() : '';
  const wish: { -readonly [name in keyof Look]: Look[name] } = {};
  const lines: string[] = [];
  for (const name of ['job', 'mood', 'colour', 'loud'] as const) {
    const word = said(name);
    if (!word) continue;
    const found = SHELF_WORDS[name].find((one) => one.toLowerCase() === word);
    if (found) wish[name] = found;
    else lines.push(`${name} is one of: ${SHELF_WORDS[name].join(', ')}.`);
  }
  if (TAKES.includes(said('takes'))) wish.takes = said('takes');
  const words = said('for')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((one) => one.length > 1 && !LITTLE.has(one))
    // "boats" finds what is for a boat, too.
    .flatMap((one) => (/[^s]s$/.test(one) && one.length > 3 ? [one, one.slice(0, -1)] : [one]));
  const isAbout = words.length > 0 ? about(words) : () => true;
  if (said('for') && words.length === 0) {
    lines.push('Say in a word or two who or what it is for: bread, a band, weddings.');
  }
  let found = cards.find(wish).filter(isAbout);
  if (found.length === 0) {
    const ofIt = cards.find({}).filter(isAbout);
    if (ofIt.length === 0) {
      // Said plainly, or it searches for the same thing in other words again and again.
      lines.push(
        `Nothing on the shelf is about “${plain(said('for'), 60)}”. Most things take any words and photos, so go by what one does. ${Object.keys(wish).length > 0 ? 'These fit the rest of what you asked' : 'These suit this page'}:`,
      );
    } else lines.push('Nothing fits all of that. The nearest:');
    found =
      [ofIt.length > 0 && words.length > 0 ? ofIt : [], cards.find(wish), cards.find({})].find(
        (some) => some.length > 0,
      ) ?? [];
  }
  const keys = ordered(
    found.map((one) => one.key),
    page,
    shelf,
  );
  lines.push(...keys.slice(0, FOUND_MOST).map((key) => shelfLine(key, shelf)));
  if (keys.length > FOUND_MOST) {
    lines.push(`${keys.length - FOUND_MOST} more. Ask for something narrower to see others.`);
  }
  const own = OWN.map((one) => one.replace('own/', '')).join(', ');
  lines.push(`Besides these there are the page's own plain things, for the move own: ${own}.`);
  return { lines, count: keys.length };
}

/** A few things that take what this person has, for an AI that can't search: key and what it is. */
export function thingsFor(
  { page, files }: Pick<PageRow, 'page' | 'files'>,
  shelf: Records,
  most: number,
): string[] {
  const placed = new Set(filesOf(page));
  const isPhotoLeft = Object.values(files).some(
    (one) => one.sort === 'picture' && !placed.has(one.id),
  );
  const takes = [
    ...(page.lists.length > 0 ? ['list'] : []),
    ...(isPhotoLeft ? ['picture', 'pictures'] : []),
  ];
  const keys = new Set(takes.flatMap((one) => cards.find({ takes: one }).map(({ key }) => key)));
  return ordered([...keys], page, shelf)
    .slice(0, most)
    .flatMap((key) => {
      const record = cards.get(key);
      return record ? [`${key}: ${record.says}`] : [];
    });
}
