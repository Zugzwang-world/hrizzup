import type { Json } from './types.ts';

export type JsonObject = { [key: string]: Json };

export const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** How deep a page's data may go. It also keeps every walk over it short. */
const DEEPEST = 24;
/** Not text the database can keep: a zero character, or half of a two-part one. */
const BROKEN_TEXT = /[\0\p{Surrogate}]/u;
const ALL_BROKEN = new RegExp(BROKEN_TEXT, 'gu');

/** Whether a value is plain data a page can hold: finite numbers, whole text, no `__proto__`, not too deep. */
export function isJson(value: unknown, deep = 0): value is Json {
  if (value === null || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return !BROKEN_TEXT.test(value);
  if (typeof value !== 'object' || deep >= DEEPEST) return false;
  if (Array.isArray(value)) return value.every((one) => isJson(one, deep + 1));
  return Object.entries(value).every(
    ([key, one]) => key !== '__proto__' && !BROKEN_TEXT.test(key) && isJson(one, deep + 1),
  );
}

/** At most so many letters of a text, without a zero character or half of a two-part one: a cut can fall through an emoji. */
export const cut = (text: string, most: number): string =>
  text.slice(0, most).replaceAll(ALL_BROKEN, '');

/** A copy with every text in it mended the same way, for what a person typed or pasted. */
export function mended<T>(value: T): T {
  if (typeof value === 'string') return cut(value, value.length) as T;
  if (Array.isArray(value)) return value.map(mended) as T;
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, mended(one)])) as T;
}

/**
 * A copy with every object's keys in one order, so the same page is the same text wherever it was put together: in a phone, on the
 * server, or read back from a database that keeps keys in an order of its own. Fields that hold nothing (`undefined`) are left out.
 */
export function sorted<T>(value: T): T {
  if (Array.isArray(value)) return value.map((one) => sorted(one)) as T;
  if (!isObject(value)) return (value === 0 ? 0 : value) as T;
  const out: JsonObject = {};
  for (const key of Object.keys(value).sort()) {
    const one = value[key];
    if (one !== undefined && key !== '__proto__') out[key] = sorted(one);
  }
  return out as T;
}

/** The value as text, the same text for the same data. */
export const textOf = (value: unknown): string => JSON.stringify(sorted(value)) ?? '';

/** Whether two values hold the same data. */
export const same = (a: unknown, b: unknown): boolean => a === b || textOf(a) === textOf(b);

/** How many bytes a value takes as JSON. */
export const bytesOf = (value: unknown): number =>
  new TextEncoder().encode(JSON.stringify(value) ?? '').length;
