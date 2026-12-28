import { isObject, type JsonObject } from './json.ts';
import type { Json } from './types.ts';

/** The parts of a path: `things/t_8k2m1p9q/fill/words`. Inside a part `~1` is a `/` and `~0` a `~`. */
export const partsOf = (path: string): string[] =>
  path === ''
    ? []
    : path.split('/').map((part) => part.replaceAll('~1', '/').replaceAll('~0', '~'));

/** One path from its parts. */
export const pathOf = (...parts: (string | number)[]): string =>
  parts.map((part) => String(part).replaceAll('~', '~0').replaceAll('/', '~1')).join('/');

/** A list whose things each have an `id`: their path part is the id, never a number. An empty list can become one. */
export const hasIds = (list: readonly Json[]): list is (JsonObject & { id: string })[] =>
  list.every((one) => isObject(one) && typeof one.id === 'string');

/** Where a part points in a list: the place of its id, or its number in a plain list. -1 when it isn't there. */
export function placeIn(list: readonly Json[], part: string): number {
  if (list.length > 0 && hasIds(list)) return list.findIndex((one) => one.id === part);
  if (!/^(0|[1-9]\d{0,4})$/.test(part)) return -1;
  return Number(part) < list.length ? Number(part) : -1;
}

/** What stands at a path, or undefined. */
export function valueAt(from: unknown, path: string | readonly string[]): Json | undefined {
  let here = from as Json | undefined;
  for (const part of typeof path === 'string' ? partsOf(path) : path) {
    if (Array.isArray(here)) here = here[placeIn(here, part)];
    else if (isObject(here)) here = Object.hasOwn(here, part) ? here[part] : undefined;
    else return undefined;
  }
  return here;
}
