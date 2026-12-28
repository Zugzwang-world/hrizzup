import { type Card, cardFor, order } from '@hrizzup/brain';
import { filesOf, OWN, type Page, type Records } from '@hrizzup/page';
import type { Look } from '@hrizzup/shelf';
import { shelf as cards } from '@hrizzup/shelf/all';
import type { PageRow } from '../studio/store.ts';
import { shelfLine } from './told.ts';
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
  const people = said('for')
    .split(/[\s,]+/)
    .filter((one) => one.length > 2);
  const forThem = people.length > 0 ? { for: [said('for'), ...people] } : {};
  let found = cards.find({ ...wish, ...forThem });
  if (found.length === 0) {
    found = [wish, forThem, {}].map((one) => cards.find(one)).find((some) => some.length > 0) ?? [];
    lines.push('Nothing fits all of that. The nearest:');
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
