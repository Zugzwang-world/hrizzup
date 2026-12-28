import { type Band, type Json, type Page, resolve, type Thing, thingsOf } from '@hrizzup/page';
import { linkWords } from '@/content/words/studio-links.ts';
import { called } from '../called.ts';
import { recordOf } from '../records.ts';

const isGroup = (value: unknown): value is { [key: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const FIRST = ['text', 'title', 'says', 'name', 'alt', 'words', 'under'];

/** The first words that stand in something: how its owner knows it again in a list of a hundred. */
function wordsIn(value: Json | undefined, deep = 0): string {
  if (typeof value === 'string') return '';
  if (Array.isArray(value)) {
    for (const one of value) {
      const found = wordsIn(one, deep + 1);
      if (found) return found;
    }
    return '';
  }
  if (!isGroup(value) || deep > 3) return '';
  for (const key of FIRST) {
    const here = value[key];
    if (typeof here === 'string' && here.trim()) return here.replace(/\s+/g, ' ').trim();
  }
  for (const [key, one] of Object.entries(value)) {
    if (key === 'to' || key === 'link') continue;
    const found = wordsIn(one, deep + 1);
    if (found) return found;
  }
  return '';
}

export type Named = { name: string; sort: string; picture?: string };

const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function named(page: Page, thing: Thing): Named {
  const fill = resolve(page, thing);
  const sort = upper(
    thing.is.startsWith('own/')
      ? called(thing).replace(/^the /, '')
      : (recordOf(thing)?.name ?? 'thing'),
  );
  const words = wordsIn(fill);
  const picture = pictureIn(fill);
  return {
    name: words.length > 64 ? `${words.slice(0, 63).trimEnd()}…` : words || sort,
    sort,
    ...(picture ? { picture } : {}),
  };
}

/** What a part of the page is called: its own words, the title that stands in it, or its place. */
export function partName(page: Page, band: Band, at: number): string {
  if (band.title) return band.title;
  const title = thingsOf(page, band.id).find((one) => one.is === 'own/title' && !one.hidden);
  return title ? named(page, title).name : linkWords.part(at + 1);
}

/** The first photo in it, by its file's id. */
export function pictureIn(value: Json | undefined): string | undefined {
  if (Array.isArray(value)) {
    for (const one of value) {
      const found = pictureIn(one);
      if (found) return found;
    }
    return undefined;
  }
  if (!isGroup(value)) return undefined;
  if (typeof value.picture === 'string' && value.picture) return value.picture;
  for (const one of Object.values(value)) {
    const found = typeof one === 'object' ? pictureIn(one) : undefined;
    if (found) return found;
  }
  return undefined;
}

export const hasPicture = (page: Page, thing: Thing): boolean =>
  thing.is === 'own/picture' ||
  thing.is === 'own/pictures' ||
  thing.is === 'own/cut' ||
  thing.is === 'own/ink' ||
  (!thing.is.startsWith('own/') && Boolean(pictureIn(resolve(page, thing))));

export const hasPrices = (page: Page): boolean =>
  page.lists.some((list) => list.items.some((item) => item.price));

export const hasReach = (page: Page): boolean =>
  Boolean(page.facts.phone || page.facts.mail || page.facts.place);
