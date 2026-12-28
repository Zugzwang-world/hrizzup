import type { Idea, PageLike, Taste } from '@hrizzup/brain';
import {
  apply,
  type ElementRecord,
  isObject,
  isOwn,
  type Json,
  type Op,
  type Page,
  resolve,
  type Thing,
} from '@hrizzup/page';
import { fetchKnown, knownOf, shelfFor } from '../known.ts';

export type { Idea };

/** The brain comes when it is first asked: the studio opens without it. */
const brain = () => import('@hrizzup/brain');

const asLike = (page: Page) => page as unknown as PageLike;

/** The day it is where whoever builds the page is: `2026-12-29`. */
const today = () => {
  const now = new Date();
  const two = (part: number) => String(part).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};

export async function ideasOf(
  page: Page,
  no: readonly string[],
  how: { about?: string; shown?: readonly string[]; most?: number } = {},
): Promise<Idea[]> {
  const [{ suggest, tasteOf }, shelf] = await Promise.all([brain(), shelfFor(page.things)]);
  const like = asLike(page);
  return suggest(like, tasteOf(like, { no }, shelf), how.most ?? 4, {
    shown: how.shown ?? [],
    today: today(),
    ...(shelf ? { shelf } : {}),
    ...(how.about ? { about: how.about } : {}),
  }).filter((idea) => idea.asks?.takes !== 'sound');
}

/** Every line that is believed about whoever the page is about. */
export async function toldOf(page: Page, no: readonly string[]): Promise<Taste['told']> {
  const [{ tasteOf }, shelf] = await Promise.all([brain(), shelfFor(page.things)]);
  return tasteOf(asLike(page), { no }, shelf).told;
}

/** An idea drawn before anybody said yes: the page as it would be, and the steps to it. */
export type Shown = { page: Page; ops: Op[]; says: string };

export async function carryOut(idea: Idea, page: Page, value?: Json): Promise<Shown | null> {
  const [{ take }, shelf] = await Promise.all([brain(), shelfFor(page.things)]);
  const taken = take(idea, asLike(page), value, shelf ? { shelf } : {});
  if (!taken) return null;
  try {
    const ops = await withTheirWords(page, taken.ops as Op[]);
    return { page: apply(page, ops).page, ops, says: taken.says };
  } catch {
    // The page moved on, and the idea with it.
    return null;
  }
}

/** The elements of the library that an idea brings onto the page. */
export const broughtBy = (page: Page, now: Page): Thing[] =>
  now.things.filter(
    ({ id, is }) => !isOwn(is) && !page.things.some((one) => one.id === id && one.is === is),
  );

/**
 * An element that an idea brings starts with the name, line and place the page already has. Which list goes into it is for the idea to
 * say: one that merely fits would make somebody's radios the stops on a map.
 */
async function withTheirWords(page: Page, ops: Op[]): Promise<Op[]> {
  const brought = broughtBy(page, apply(page, ops).page);
  if (brought.length === 0) return ops;
  const [{ yours }] = await Promise.all([
    import('@/components/market/yours.ts'),
    fetchKnown(brought),
  ]);
  const words = { ...page, lists: [] };
  return brought.reduce((all, thing) => {
    const record = knownOf(thing);
    if (!record || !isObject(thing.fill)) return all;
    const fill = { ...yours(words, record as unknown as ElementRecord), ...thing.fill };
    return all.map((op) => {
      if (op.do === 'add' && op.in === 'things' && op.one.id === thing.id)
        return { ...op, one: { ...op.one, fill } };
      const isFill = op.do === 'set' && op.at === `things/${thing.id}/fill`;
      return isFill ? { ...op, to: fill } : op;
    });
  }, ops);
}

/** Stands in for an answer until there is one, so the idea can be seen while it is asked. A picture or a song can't be made up. */
export function meanwhile(idea: Idea): Json | undefined {
  switch (idea.asks?.takes) {
    case 'line':
    case 'words':
    case 'place':
      return '…';
    case 'hours':
      return {
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        week: week(['10:00', '18:00']),
      };
    default:
      return undefined;
  }
}

/** Whether there is anything of this thing to see yet: a word, a number, a picture. Without them it is an empty square. */
export function isSeen(page: Page, thing: Thing): boolean {
  if (thing.is === 'own/facts') return Object.keys(page.facts).length > 0;
  if (!thing.is.startsWith('own/') || thing.is === 'own/ink') return true;
  const says = (value: Json | undefined): boolean =>
    typeof value === 'string'
      ? /[\p{L}\p{N}]{2}/u.test(value)
      : value !== null && typeof value === 'object' && Object.values(value).some(says);
  return says(resolve(page, thing));
}

const week = (open: [string, string]): Json =>
  Array.from({ length: 7 }, (_, day) => (day > 0 && day < 6 ? [open] : []));
