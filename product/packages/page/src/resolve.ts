import { isObject, type JsonObject } from './json.ts';
import { partsOf, valueAt } from './path.ts';
import type { ElementRecord, Recipe } from './record.ts';
import type { Item, Json, List, Page, Thing } from './types.ts';

/** `{ "$from": "lists/l_x1", "as": "board" }`: this value is filled from the page. */
export type From = { $from: string; as?: string };

export const isFrom = (value: unknown): value is From =>
  isObject(value) && typeof value.$from === 'string';

/** A list as an element's own list, by its recipe. Without one, the items as they are. */
export function pourList(list: List, recipe?: Recipe): Json[] {
  if (!recipe) return list.items.map((item) => ({ ...item }) as JsonObject);
  return list.items.slice(0, recipe.most ?? list.items.length).map((item) => {
    const out: JsonObject = { id: item.id };
    for (const [field, how] of Object.entries(recipe.give)) {
      const value = typeof how === 'string' ? item[how] : given(item, how);
      if (value !== undefined) out[field] = value;
    }
    return out;
  });
}

function given(item: Item, how: Exclude<Recipe['give'][string], string>): Json | undefined {
  const value = item[how.take];
  if (how.yes === undefined && how.no === undefined) return value;
  return value ? how.yes : how.no;
}

/** What a `$from` names: the page's name or line, a fact, a list poured, or one value of a list's item. */
export function takeFrom(page: Page, from: From, record?: ElementRecord): Json | undefined {
  const parts = partsOf(from.$from);
  const [root, id, items] = parts;
  if ((root === 'name' || root === 'line') && parts.length === 1) return page[root];
  if (root === 'facts' && parts.length > 1) return valueAt(page, parts);
  if (root !== 'lists') return undefined;
  if (parts.length === 2) {
    const list = page.lists.find((one) => one.id === id);
    return list && pourList(list, from.as === undefined ? undefined : record?.recipes?.[from.as]);
  }
  return items === 'items' && parts.length > 3 ? valueAt(page, parts) : undefined;
}

/** The same value with every `$from` in it answered by `take`. What answers undefined is left out. */
export function fillIn(value: Json, take: (from: From) => Json | undefined): Json | undefined {
  if (isFrom(value)) return take(value);
  if (Array.isArray(value)) {
    return value.map((one) => fillIn(one, take)).filter((one) => one !== undefined);
  }
  if (!isObject(value)) return value;
  const out: JsonObject = {};
  for (const [key, one] of Object.entries(value)) {
    const filled = fillIn(one, take);
    if (filled !== undefined) out[key] = filled;
  }
  return out;
}

/** A thing's finished fill: everything poured in from the page's lists, names and facts. */
export function resolve(page: Page, thing: Thing, record?: ElementRecord): Json {
  return fillIn(thing.fill, (from) => takeFrom(page, from, record)) ?? {};
}

/** Every `$from` in a value. */
export function fromsIn(value: Json): From[] {
  if (isFrom(value)) return [value];
  if (Array.isArray(value)) return value.flatMap(fromsIn);
  return isObject(value) ? Object.values(value).flatMap(fromsIn) : [];
}
