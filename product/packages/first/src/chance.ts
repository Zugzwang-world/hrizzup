/** Chance that can be asked again: the same words give the same page, on every machine. */
export type Chance = {
  /** 0 up to 1. */
  next(): number;
  one<T>(from: readonly T[]): T | undefined;
  /** All of them, in another order. */
  mixed<T>(from: readonly T[]): T[];
  /** Eight letters or digits, for an id. */
  letters(count: number): string;
};

const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function chanceOf(seed: string): Chance {
  let state = 2166136261;
  for (const letter of seed)
    state = Math.imul(state ^ (letter.codePointAt(0) as number), 16777619) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const upTo = (most: number) => Math.floor(next() * most);
  return {
    next,
    one: (from) => from[upTo(from.length)],
    mixed(from) {
      const out = [...from];
      for (let at = out.length - 1; at > 0; at--) {
        const other = upTo(at + 1);
        [out[at], out[other]] = [out[other] as (typeof out)[0], out[at] as (typeof out)[0]];
      }
      return out;
    },
    letters: (count) => Array.from({ length: count }, () => LETTERS[upTo(36)]).join(''),
  };
}
