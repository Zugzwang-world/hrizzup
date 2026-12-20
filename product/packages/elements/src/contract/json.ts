import type { Problem } from './types.ts';

/** Nesting deeper than this is refused rather than followed (a record's settings are about eight deep). */
export const MAX_DEPTH = 64;

/** A string holding a lone surrogate (not UTF-8) or a NUL (which `jsonb` can't hold). */
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

function badString(text: string): boolean {
  return text.includes('\u0000') || LONE_SURROGATE.test(text);
}

/**
 * Every place where a value isn't plain JSON, as `not_json` problems (at most `limit`): `undefined`, a
 * function, a symbol, a bigint, `NaN` or an infinity, a number whose `JSON.stringify` text holds an `e` or `E`
 * (its size couldn't be counted as Postgres prints it), an object whose prototype isn't `Object.prototype` or
 * `null`, a string or name with a lone surrogate or a NUL, and nesting past `MAX_DEPTH`. The database never
 * receives any of these.
 */
export function notJsonProblems(value: unknown, path = '', limit = 50): Problem[] {
  const problems: Problem[] = [];
  const bad = (at: string): void => {
    if (problems.length < limit) problems.push({ path: at, code: 'not_json' });
  };
  const walk = (item: unknown, at: string, depth: number): void => {
    if (problems.length >= limit) return;
    if (depth > MAX_DEPTH) {
      bad(at);
      return;
    }
    if (item === null || typeof item === 'boolean') return;
    if (typeof item === 'string') {
      if (badString(item)) bad(at);
      return;
    }
    if (typeof item === 'number') {
      if (!Number.isFinite(item) || /[eE]/.test(JSON.stringify(item))) bad(at);
      return;
    }
    if (Array.isArray(item)) {
      for (let i = 0; i < item.length; i++) {
        // A hole in an array reads as `undefined`, which `JSON.stringify` would turn into `null`.
        walk(Object.hasOwn(item, i) ? item[i] : undefined, `${at}[${i}]`, depth + 1);
      }
      return;
    }
    if (typeof item === 'object') {
      const proto = Object.getPrototypeOf(item);
      if (proto !== Object.prototype && proto !== null) {
        bad(at);
        return;
      }
      for (const name of Object.keys(item)) {
        const next = at === '' ? name : `${at}.${name}`;
        if (badString(name)) {
          bad(next);
          continue;
        }
        walk((item as { [name: string]: unknown })[name], next, depth + 1);
      }
      return;
    }
    bad(at);
  };
  walk(value, path, 0);
  return problems;
}
