import { chance } from './chance.ts';
import { type Part, part } from './drawing.ts';
import type { Laid } from './lay.ts';
import type { LetterSet } from './sets.ts';

/** Pictures a way may use. Addresses only: this package never fetches anything. */
export type Art = {
  /** Worn paint as a grey picture that repeats: dark where the paint has gone. */
  readonly worn?: string;
  /** Glitter, see-through, that repeats: dark and light grains. And its brightest grains alone. */
  readonly glitter?: string;
  readonly spark?: string;
  /** The five relief papers cut letters are cut from (grey, repeats). */
  readonly papers?: readonly string[];
  /** The person's own photographs, for cut letters. */
  readonly photos?: readonly string[];
  /** A small soft picture of a place, for chrome to mirror. */
  readonly place?: string;
};

export type Inks = {
  /** The letters, their shadow, a second colour, the light in a bulb. */
  readonly ink: string;
  readonly shade: string;
  readonly second: string;
  readonly lamp: string;
  /** What the title stands on, so an edge can be told from the wall. */
  readonly ground: string;
  /** All five colours of the page. */
  readonly five: readonly string[];
};

export type Stage = {
  readonly id: string;
  readonly laid: Laid;
  readonly inks: Inks;
  readonly art: Art;
  readonly seed: number;
  /** 0 new, 1 nearly gone */
  readonly worn: number;
  /** 0 daylight, bulbs out; 1 night, all burning */
  readonly lit: number;
  /** Room round the letters for shadows and edges, in thousandths of an em */
  readonly pad: number;
  readonly luck: (x: number, y: number) => number;
  /** The whole outline once, to be used again: `use()` */
  readonly use: (set?: Record<string, string | number | undefined>) => Part;
};

export type Way = {
  readonly pad: number;
  /** With more letters than this it would weigh too much, or be a wall of noise: then it is printed. */
  readonly most: number;
  /** Letters of its own, whatever lettering was chosen. */
  readonly set?: LetterSet;
  readonly draw: (stage: Stage) => {
    defs?: readonly Part[];
    body: readonly Part[];
    moves?: boolean;
  };
};

export function stageOf(from: Omit<Stage, 'id' | 'luck' | 'use'>, id: string): Stage {
  return {
    ...from,
    id,
    luck: (x, y) => chance(x, y, from.seed),
    use: (set = {}) => part('use', { href: `#${id}`, ...set }),
  };
}
