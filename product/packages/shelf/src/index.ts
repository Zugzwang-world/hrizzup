import type { ElementRecord, Json, List, Records } from '@hrizzup/page';
import { records } from './records.ts';

export type { ElementRecord, Field, Fields, Recipe, Records } from '@hrizzup/page';

/** What somebody looks for. Every word left out matches all. */
export type ShelfWish = {
  job?: string;
  mood?: string;
  /** Who it suits: `musician`. */
  for?: string;
  colour?: string;
  /** The loudest it may be, 0 to 100. */
  loud?: number;
};

export type Shelf = Records & {
  all: readonly ElementRecord[];
  find(wish?: ShelfWish): ElementRecord[];
};

const has = (words: readonly string[] | undefined, word: string | undefined) =>
  word === undefined || (words ?? []).includes(word);

/** A shelf over any records, so a test can bring its own. */
export function shelfOf(all: readonly ElementRecord[]): Shelf {
  const byKey = new Map(all.map((one) => [`${one.key}@${one.version}`, one]));
  return {
    all,
    get: (is, ver) => byKey.get(`${is}@${ver}`),
    find: (wish = {}) =>
      all.filter(
        (one) =>
          !one.waits &&
          has(one.job, wish.job) &&
          has(one.mood, wish.mood) &&
          has(one.suits, wish.for) &&
          has(one.colour, wish.colour) &&
          (wish.loud === undefined || (one.loud ?? 0) <= wish.loud),
      ),
  };
}

/** Every element people can put on a page. */
export const shelf: Shelf = shelfOf(records);

/** The fill that shows a list in an element: it stays tied to the list, so a changed price changes here too. `{}` if it can't. */
export function pour(list: List, record: ElementRecord): Json {
  for (const [as, recipe] of Object.entries(record.recipes ?? {})) {
    if (recipe.into && list.items.length >= (recipe.least ?? 0)) {
      return { [recipe.into]: { $from: `lists/${list.id}`, as } };
    }
  }
  return {};
}
