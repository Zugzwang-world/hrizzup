import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DIGEST_KEYS, DIGEST_WORDS } from './words.ts';

/**
 * The store refuses a digest that holds a word or a key it doesn't know, so its two lists have to hold ours. A new one goes into the
 * database first, in a migration of its own that writes the function anew: the newest one counts.
 */

const MIGRATIONS = new URL('../../../../../infra/supabase/migrations/', import.meta.url);
const ALL = readdirSync(MIGRATIONS)
  .sort()
  .map((file) => readFileSync(new URL(file, MIGRATIONS), 'utf8'))
  .join('\n');

/** What the newest `brain.<name>()` answers. */
function listed(name: string): string[] {
  const body = ALL.split(`function brain.${name}()\nreturns text[]`).at(-1)?.split('$$')[1] ?? '';
  return [...body.matchAll(/'([^']+)'/g)].map(([, word]) => word as string);
}

describe('the words and keys of a digest', () => {
  it.each([
    ['_words', DIGEST_WORDS],
    ['_keys', DIGEST_KEYS],
  ])('are all in the store’s own list, %s', (name, ours) => {
    const theirs = listed(name);
    expect(theirs.length).toBeGreaterThan(15);
    expect(ours.filter((one) => !theirs.includes(one))).toEqual([]);
  });
});
