import { loads } from './made/load.ts';
import { nameOf } from './shelf.ts';
import type { Card, ElementRecord } from './types.ts';

const held = new Map<string, Promise<ElementRecord | null>>();
const none = Promise.resolve(null);

/**
 * One element's record, fetched once. Without a version: the newest. The same element is always the same promise, so whoever waits for
 * it while drawing (React's `use`) waits once.
 */
export function load(key: string, version?: number): Promise<ElementRecord | null> {
  const name = version === undefined ? newestOf(key) : nameOf(key, version);
  if (!name || !Object.hasOwn(loads, name)) return none;
  const waiting = held.get(name);
  if (waiting) return waiting;
  const coming = (loads[name]?.() ?? Promise.resolve(null)).then(
    (one) => (one ? (one.default as ElementRecord) : null),
    (error: unknown) => {
      held.delete(name); // the line broke: the next one who asks tries again
      throw error;
    },
  );
  held.set(name, coming);
  return coming;
}

const newestOf = (key: string): string | undefined =>
  Object.keys(loads)
    .filter((name) => name.startsWith(`${key}@`))
    .sort((a, b) => Number(b.split('@')[1]) - Number(a.split('@')[1]))[0];

/** All cards, for looking through the shelf in a browser. */
export const loadCards = async (): Promise<readonly Card[]> =>
  (await import('./made/cards.json', { with: { type: 'json' } }))
    .default as unknown as readonly Card[];
