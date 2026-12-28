import type { Json, Way } from './page.ts';
import type { Sort, Trait } from './see.ts';
import type { Ask, Facets } from './types.ts';
import type { Doing, Goes, Job, Kind, Verb } from './words.ts';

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
  kind?: readonly Kind[];
  doing?: readonly Doing[];
  /** The page has nothing like it. */
  none?: true;
};

export type Where =
  | { at: 'top' | 'second' | 'end' }
  | { at: 'after' | 'before' | 'with' | 'in'; of: string };

export type BandLook = {
  way?: Way;
  wide?: 2 | 3 | 4;
  air?: 'close' | 'normal' | 'far';
  edge?: 'page' | 'window';
  title?: string;
};

/** What to do. Names in `of` and `to` are the ones the needs gave. */
export type Act =
  // Where things stand.
  | ({ act: 'way'; of: string } & BandLook)
  | ({ act: 'own'; of: string } & BandLook)
  | { act: 'up'; of: string; to: 'top' | 'second' | 'end' }
  | { act: 'first'; of: string }
  | { act: 'next'; of: string; to: string; side?: 'before' | 'after' }
  | { act: 'span'; of: string; to: 1 | 2 | 3 | 4 }
  | { act: 'gather'; of: 'picture' | 'day'; way: 'wall' | 'two' | 'strip' }
  | { act: 'hide'; of: string }
  // What comes to stand there.
  | ({ act: 'add'; is: string; fill: Json; look?: Json; where: Where } & { band?: BandLook })
  | ({ act: 'piece'; wants: Facets; pour?: string; where: Where } & { band?: BandLook })
  | { act: 'swap'; of: string; wants: Facets; pour?: string }
  /** The first sentence of a text becomes a thing of its own, above it. */
  | { act: 'split'; of: string }
  // What it says and how.
  | { act: 'write'; of: string; field: string; to: string }
  /** The person's answer goes into the open place of an element that asked for it. */
  | { act: 'answer'; of: string }
  | { act: 'dress'; of: string; field: string; to: string }
  /** The person's answer becomes the name of a part of the page, or of a list. */
  | { act: 'title' | 'name'; of: string }
  | { act: 'back'; of: string; words: string }
  | { act: 'opens'; of: string; to: string }
  | { act: 'power'; of: string; to: string }
  // How the page looks.
  | { act: 'light'; to: 'day' | 'dusk' | 'night' | 'hour' }
  | { act: 'dial'; which: Dial; by: number; of?: string }
  | { act: 'text'; to: string }
  | { act: 'hand'; to: string }
  | { act: 'letters'; way: string; set?: string }
  | { act: 'tie'; to: string; of?: string }
  | { act: 'ground'; of: string }
  | { act: 'floor'; to: string; of?: string }
  // What the page knows.
  | { act: 'room'; called: string; takes: readonly string[] }
  | { act: 'fact'; which: 'hours' | 'place' | 'phone' | 'song' | 'loves' | 'for' | 'line' }
  | { act: 'list'; called: string; as: string }
  /** One more line at the end of a list. */
  | { act: 'row'; of: string; says: string }
  /** What one of the owner's other places is called here. */
  | { act: 'link'; of: string; says: string }
  | { act: 'item'; of: string; set: 'note' | 'when' | 'price' | 'picture' | 'off' };

export type Dial = 'night' | 'messy' | 'loud' | 'worn';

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
