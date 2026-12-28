import { recipeFor } from '@hrizzup/brain';
import type { ElementRecord, Json, JsonObject, Page, Thing } from '@hrizzup/page';
import { isObject } from '@hrizzup/page';
import { market } from '@/content/words/market.ts';

/** Where on a page the words for a field stand, by the field's own `from`. */
const PLACES = {
  // A page nobody has named yet has no name to give: the element keeps the one it begins with.
  name: { at: 'name', of: ({ name }: Page) => (name === market.newPage ? '' : name) },
  line: { at: 'line', of: (page: Page) => page.line },
  place: { at: 'facts/place/words', of: (page: Page) => page.facts.place?.words },
} as const;

const hasPlace = (from: string | undefined): from is keyof typeof PLACES =>
  from !== undefined && Object.hasOwn(PLACES, from);

/** The page a thing goes on: the one of their own they touched last; a gift they are making only when there is no other. */
export function pageOf<P extends { sort: string; touched: string }>(
  pages: readonly P[],
): P | undefined {
  const last = pages.toSorted((a, b) => b.touched.localeCompare(a.touched));
  return last.find(({ sort }) => sort === 'mine') ?? last[0];
}

/** One value put into a fill at `words/title`, beside what is there. */
function put(fill: JsonObject, at: readonly string[], value: Json): void {
  const [first, ...rest] = at;
  if (first === undefined) return;
  if (rest.length === 0) {
    fill[first] = value;
    return;
  }
  const inside = fill[first];
  const next: JsonObject = isObject(inside) ? inside : {};
  fill[first] = next;
  put(next, rest, value);
}

/**
 * An element filled with what this page already says: its owner's name, line and place, and the first of their lists that belongs in
 * it. Nothing is copied: a name changed later changes in it too. The rest stays as the element begins.
 */
export function yours(page: Page, record: ElementRecord): JsonObject {
  const fill: JsonObject = {};
  const walk = (fields: ElementRecord['fill'], path: readonly string[]) => {
    for (const [name, field] of Object.entries(fields)) {
      if (field.kind === 'group') walk(field.fields, [...path, name]);
      else if ((field.kind === 'text' || field.kind === 'long_text') && hasPlace(field.from)) {
        const { at, of } = PLACES[field.from];
        const words = of(page);
        if (words && [...words].length <= field.max) put(fill, [...path, name], { $from: at });
      }
    }
  };
  walk(record.fill, []);
  // The first of their lists that is about the same thing, long enough, and not so long that it would be cut off.
  for (const list of page.lists) {
    const fits = recipeFor(record, list);
    const recipe = record.recipes?.find(({ to, as }) => to === fits?.to && as === fits.as);
    if (!recipe) continue;
    for (const [name, value] of Object.entries(recipe.also ?? {})) put(fill, [name], value as Json);
    put(fill, recipe.to.split('/'), { $from: `lists/${list.id}`, as: recipe.as });
    break;
  }
  return fill;
}

/** The element as a thing of this page, not in any band yet. */
export const thingOf = (page: Page, record: ElementRecord, id: string): Thing => ({
  id,
  band: '',
  is: record.key,
  ver: record.version,
  fill: yours(page, record),
  look: {},
});
