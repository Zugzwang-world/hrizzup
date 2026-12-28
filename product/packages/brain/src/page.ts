/**
 * What the brain reads of a page. It is a shape, not an import: a page of the builder fits it as it is,
 * and the brain stays a package of its own that knows nothing about the site.
 *
 * Reading happens where the page already is, in its owner's browser. Only `digest` (learn/digest.ts)
 * ever makes something that leaves, and it holds the brain's own words only.
 */

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type Way = 'one' | 'side' | 'grid' | 'strip' | 'list' | 'full' | 'free';

export type BandLike = {
  id: string;
  room: string;
  way: Way;
  wide?: 2 | 3 | 4;
  air?: 'close' | 'normal' | 'far';
  edge?: 'page' | 'window';
  title?: string;
  hidden?: true;
};

export type ThingLike = {
  id: string;
  band: string;
  is: string;
  ver: number;
  fill: Json;
  look: Json;
  span?: 1 | 2 | 3 | 4;
  does?: { open?: string; power?: string };
  back?: { words?: string; picture?: string };
  from?: { page?: string; remix?: string; by?: string };
  hidden?: true;
};

export type ItemLike = {
  id: string;
  name: string;
  note?: string;
  price?: string;
  when?: string;
  count?: number;
  picture?: string;
  sound?: string;
  link?: string;
  off?: boolean;
};

export type ListLike = { id: string; name: string; items: ItemLike[] };

export type FactsLike = {
  for?: string[];
  loves?: string[];
  hours?: { zone: string; week: [string, string][][]; note?: string };
  place?: { words: string; city?: string; country?: string; map?: string };
  phone?: string;
  mail?: string;
  links?: { id: string; to: string; says: string }[];
  song?: { link: string; title: string; by?: string; cover?: string };
};

export type LookLike = {
  ground: { sort: string; is?: string; file?: string; scale?: number };
  colours: [string, string, string, string, string];
  light: 'day' | 'dusk' | 'night' | 'hour';
  letters: { way: string; set: string; ink?: string; shade?: string };
  hand: string;
  text: string;
  tie: string;
  dials: { night: number; messy: number; loud: number; worn: number };
};

export type PageLike = {
  kind: 'person' | 'business' | 'organisation';
  name: string;
  line: string;
  facts: FactsLike;
  lists: ListLike[];
  look: LookLike;
  rooms: { id: string; word: string; name: string }[];
  bands: BandLike[];
  things: ThingLike[];
  gift?: { to: string; from: string; words?: string; day?: string };
};

/** The builder's small changes (the shared step format): the only way anything on a page moves. */
export type Op =
  | { do: 'set'; at: string; to: Json }
  | { do: 'cut'; at: string }
  | { do: 'add'; in: string; one: { id: string } & Record<string, unknown>; after?: string | null }
  | { do: 'drop'; in: string; id: string }
  | { do: 'move'; in: string; id: string; after: string | null };

/** One element of the shelf, as far as the brain reads it. */
export type RecordLike = {
  key: string;
  version: number;
  name?: string;
  says?: string;
  job?: readonly string[];
  kind?: string;
  mood?: readonly string[];
  goes?: readonly string[];
  colour?: readonly string[];
  loud?: string;
  size?: string;
  waits?: boolean;
  /** How a list, a name or a picture pours into it: each has a name that a page's fill can point to. */
  recipes?: readonly { as: string; from: string; into?: string; least?: number; most?: number }[];
};

/** The shelf, as far as the brain asks it. */
export type ShelfLike = {
  all(): readonly RecordLike[];
  get(is: string, ver?: number): RecordLike | undefined;
};
