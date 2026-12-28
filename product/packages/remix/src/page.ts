import type { Look, Op } from '@hrizzup/page';

/** The page document is `@hrizzup/page`'s. These are the parts of it that this package has a name for. */
export type {
  Band,
  Box,
  Facts,
  Item,
  Json,
  JsonObject as Obj,
  List,
  Look,
  Op,
  Page,
  Thing,
  Way,
} from '@hrizzup/page';

export type Dials = Look['dials'];
export type Five = Readonly<Look['colours']>;
export type Ground = Look['ground'];
export type GroundSort = Ground['sort'];
export type Light = Look['light'];
export type TextFace = Look['text'];
export type Tie = Look['tie'];

/** What every function here gives: the changes, and the line a person reads in the history. */
export type Move = { readonly ops: readonly Op[]; readonly says: string };
