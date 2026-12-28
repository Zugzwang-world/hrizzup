import type { Idea, PageLike, Taste } from '@hrizzup/brain';
import { apply, type Json, type Op, type Page, resolve, type Thing } from '@hrizzup/page';

export type { Idea };

/** The brain comes when it is first asked: the studio opens without it. */
const brain = () => import('@hrizzup/brain');

const asLike = (page: Page) => page as unknown as PageLike;

export async function ideasOf(
  page: Page,
  no: readonly string[],
  how: { about?: string; shown?: readonly string[]; most?: number } = {},
): Promise<Idea[]> {
  const { suggest, tasteOf } = await brain();
  const like = asLike(page);
  return suggest(like, tasteOf(like, { no }), how.most ?? 4, {
    shown: how.shown ?? [],
    ...(how.about ? { about: how.about } : {}),
  }).filter((idea) => idea.asks?.takes !== 'sound');
}

/** Every line that is believed about whoever the page is about. */
export async function toldOf(page: Page, no: readonly string[]): Promise<Taste['told']> {
  const { tasteOf } = await brain();
  return tasteOf(asLike(page), { no }).told;
}

/** An idea drawn before anybody said yes: the page as it would be, and the steps to it. */
export type Shown = { page: Page; ops: Op[]; says: string };

export async function carryOut(idea: Idea, page: Page, value?: Json): Promise<Shown | null> {
  const { take } = await brain();
  const taken = take(idea, asLike(page), value);
  if (!taken) return null;
  const ops = taken.ops as Op[];
  try {
    return { page: apply(page, ops).page, ops, says: taken.says };
  } catch {
    // The page moved on, and the idea with it.
    return null;
  }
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
