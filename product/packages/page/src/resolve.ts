import { laidUnder, pourList, recipeOf } from '@hrizzup/shelf';
import { isObject, type JsonObject } from './json.ts';
import { partsOf, valueAt } from './path.ts';
import type { ElementRecord } from './record.ts';
import type { Json, List, Page, Thing } from './types.ts';

/**
 * `{ "$from": "lists/l_x1", "as": "board" }`: this value is filled from the page. A phone number or a mail address `as` a `link` is
 * the address that calls or writes: a "Call me" that follows the number wherever it is changed.
 */
export type From = { $from: string; as?: string };

export const isFrom = (value: unknown): value is From =>
  isObject(value) && typeof value.$from === 'string';

/**
 * A list as an element's own list, by the shelf's recipe. An element that has recipes, asked by a name it doesn't know, gets nothing:
 * never the items as they are, which hold more than it may show. Without recipes, or without a name, they go as they are.
 */
function poured(
  list: List,
  record: ElementRecord | undefined,
  as: string | undefined,
): Json[] | undefined {
  const recipe = as === undefined ? undefined : recipeOf(record ?? {}, as);
  // The shelf hands out what nobody may change; what it pours is made fresh.
  if (recipe) return pourList(list.items, recipe) as Json[];
  if (as !== undefined && record?.recipes?.length) return undefined;
  return list.items.map((item) => ({ ...item }));
}

const reaching = (fact: string, value: string): string =>
  fact === 'facts/phone'
    ? `tel:${value.replace(/[^+\d]/g, '')}`
    : fact === 'facts/mail'
      ? `mailto:${value.trim()}`
      : value;

/** What a `$from` names: the page's name or line, a fact, a list poured, or one value of a list's item. */
export function takeFrom(page: Page, from: From, record?: ElementRecord): Json | undefined {
  const parts = partsOf(from.$from);
  const [root, id, items] = parts;
  if ((root === 'name' || root === 'line') && parts.length === 1) return page[root];
  if (root === 'facts' && parts.length > 1) {
    const value = valueAt(page, parts);
    return from.as === 'link' && typeof value === 'string' ? reaching(from.$from, value) : value;
  }
  if (root !== 'lists') return undefined;
  if (parts.length === 2) {
    const list = page.lists.find((one) => one.id === id);
    return list && poured(list, record, from.as);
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

/**
 * A fill with every `$from` answered by `take`, and with what makes way for what was poured (a recipe's `also`): the element's own
 * samples beside the person's list go. What the person put there themselves always stays.
 */
export function pouredIn(
  fill: Json,
  record: ElementRecord | undefined,
  take: (from: From) => Json | undefined,
): Json {
  const also: JsonObject[] = [];
  const filled = fillIn(fill, (from) => {
    const value = take(from);
    const recipe = value === undefined || !from.as ? undefined : recipeOf(record ?? {}, from.as);
    if (recipe?.also) also.push(recipe.also as JsonObject);
    return value;
  });
  return also.reduce<Json>((over, under) => laidUnder(under, over) as Json, filled ?? {});
}

/** A thing's finished fill: everything poured in from the page's lists, names and facts. */
export function resolve(page: Page, thing: Thing, record?: ElementRecord): Json {
  return pouredIn(thing.fill, record, (from) => takeFrom(page, from, record));
}

/** Every `$from` in a value. */
export function fromsIn(value: Json): From[] {
  if (isFrom(value)) return [value];
  if (Array.isArray(value)) return value.flatMap(fromsIn);
  return isObject(value) ? Object.values(value).flatMap(fromsIn) : [];
}
