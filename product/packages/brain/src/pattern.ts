import type { Json, Way } from './page.ts';
import type { Sort, Trait } from './see.ts';
import type { Ask, Facets } from './types.ts';
import type { Goes, Job, Verb } from './words.ts';

/**
 * A pattern is one thing people do with things, said in general (CHARTER.md, "The book of moves"). It is
 * data, whether we wrote it or it was learnt, so it can be read, weighed, struck and taken back.
 */

/** Something the page must have, or must not have, and the name it goes by in the rest of the pattern. */
export type Need = {
  a: Sort;
  as?: string;
  is?: readonly Trait[];
  not?: readonly Trait[];
  /** Only things from these parts of life, or that do these jobs. */
  goes?: readonly Goes[];
  job?: readonly Job[];
  /** The page has nothing like it. */
  none?: true;
};

export type Where =
  | { at: 'top' | 'second' | 'end' }
  | { at: 'after' | 'before' | 'with'; of: string };

export type BandLook = {
  way?: Way;
  wide?: 2 | 3 | 4;
  air?: 'close' | 'normal' | 'far';
  edge?: 'page' | 'window';
  title?: string;
};

/** What to do. Names in `of` and `to` are the ones the needs gave. */
export type Act =
  | ({ act: 'way'; of: string } & BandLook)
  | ({ act: 'own'; of: string } & BandLook)
  | { act: 'up'; of: string; to: 'top' | 'second' | 'end' }
  | { act: 'first'; of: string }
  | { act: 'next'; of: string; to: string; side?: 'before' | 'after' }
  | ({ act: 'add'; is: string; fill: Json; where: Where } & { band?: BandLook })
  | ({ act: 'piece'; wants: Facets; pour?: string; where: Where } & { band?: BandLook })
  | { act: 'swap'; of: string; wants: Facets; pour?: string }
  | { act: 'hide'; of: string }
  | { act: 'light'; to: 'day' | 'dusk' | 'night' | 'hour' }
  | { act: 'dial'; which: 'night' | 'messy' | 'loud' | 'worn'; by: number }
  | { act: 'text'; to: string }
  | { act: 'letters'; way: string }
  | { act: 'tie'; to: string; of?: string }
  | { act: 'ground'; of: string }
  | { act: 'back'; of: string; words: string }
  | { act: 'opens'; of: string; to: string }
  | { act: 'room'; called: string; takes: readonly string[] }
  | { act: 'fact'; which: 'hours' | 'place' | 'phone' | 'song' | 'loves' | 'for' }
  | { act: 'list'; called: string; as: string }
  | { act: 'item'; of: string; set: 'note' | 'when' | 'price' | 'off' };

/** One thing a pattern stands on, so it can be counted again without it. */
export type Rest = { source: 5 | 4 | 3 | 2 | 1; id: string; day?: string };

export type Pattern = {
  id: string;
  verb: Verb;
  /** 1: what a visitor needs. 2: what makes it more this person's. 3: what surprises. */
  stage: 1 | 2 | 3;
  when: readonly Need[];
  /** The pages it suits more than others. */
  on?: Facets;
  do: readonly Act[];
  says: string;
  /** Why here. Never that others do it. */
  why: string;
  done: string;
  asks?: Ask;
  /** The part of life this way of doing things comes from, so we know when it has travelled far. */
  home?: readonly Goes[];
  rests: readonly Rest[];
  /** Counted from published pages only: pages where it stayed, pages that did it, people, sorts of page. */
  kept?: number;
  tried?: number;
  people?: number;
  kinds?: number;
  state?: 'waiting' | 'on' | 'resting' | 'struck';
  since?: number;
};

/** What learning adds to what we wrote. Without it, the written book is all there is. */
export type Learnt = {
  version: number;
  patterns: readonly Pattern[];
  /** How much of each pattern to give, 1 being as written. The brake against sameness turns this. */
  dose: Readonly<Record<string, number>>;
  struck: readonly string[];
};

export const NOTHING_LEARNT: Learnt = { version: 0, patterns: [], dose: {}, struck: [] };
