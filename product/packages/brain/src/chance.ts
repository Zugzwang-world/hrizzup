/**
 * Chance that can be repeated: the same page, asked the same way, gets the same answer, so an idea
 * doesn't change under somebody's finger and a remark can be traced to what was shown.
 */

/** A 32-bit number from any text (FNV-1a). */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Numbers from 0 to 1, always the same row for the same seed (mulberry32). */
export function chance(seed: string | number): () => number {
  let state = typeof seed === 'number' ? seed >>> 0 : hash(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One of a list, by weight. Undefined when nothing has any weight. */
export function draw<T>(
  from: readonly T[],
  weight: (one: T) => number,
  next: () => number,
): T | undefined {
  const weights = from.map((one) => Math.max(0, weight(one)));
  const all = weights.reduce((sum, w) => sum + w, 0);
  if (all <= 0) return undefined;
  let at = next() * all;
  for (let i = 0; i < from.length; i += 1) {
    at -= weights[i] ?? 0;
    if (at < 0) return from[i];
  }
  return from[from.length - 1];
}

const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';

/** A new id in the builder's shape: 't_' and eight letters or digits. */
export function newId(sort: 't' | 'b' | 'l' | 'i' | 'r', next: () => number = Math.random): string {
  let id = `${sort}_`;
  for (let i = 0; i < 8; i += 1) id += LETTERS[Math.floor(next() * LETTERS.length)];
  return id;
}
