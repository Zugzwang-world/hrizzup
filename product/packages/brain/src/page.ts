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
  ground?: LookLike['ground'];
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
  tie?: string;
  tone?: Partial<LookLike['dials']>;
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

/** How a person's list, words or picture go into a piece: the shelf's own shape, as far as we read it. */
export type RecipeLike = {
  as: string;
  /** Which field it fills: `board`, `words/title`. */
  to: string;
  takes: string;
  least?: number;
  most?: number;
  /** What the lines must have for it to look meant. */
  needs?: readonly ('name' | 'note' | 'price' | 'when' | 'count' | 'picture' | 'sound' | 'link')[];
};

/** One place of an element that a person can fill, as its record describes it. */
export type FieldLike = {
  kind: string;
  /** The question a person hears. */
  ask?: string;
  label?: string;
  /** Which of the first answers fills it by itself. */
  from?: string;
  /** What sort of file: a picture, a sound. For a list, what its lines are. */
  of?: string | FieldLike;
  fields?: { readonly [name: string]: FieldLike };
};

/** One element of the shelf, as far as the brain reads it: its short card or its whole record. */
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
  size?: string | { half?: boolean; page?: boolean };
  waits?: boolean;
  /** Who it could be for, in our own words: "repair shop", "teacher". */
  suits?: readonly string[];
  /** What goes into it, by name: `list:board`, `picture:wall`. */
  pours?: readonly string[];
  recipes?: readonly RecipeLike[];
  /** Only in the whole record: every place a person can fill. */
  fill?: { readonly [name: string]: FieldLike };
  /** On a short card: only the recipes that take a list. */
  lists?: readonly Omit<RecipeLike, 'takes'>[];
  /** Without the person's own pictures it is only right for these: bread, records, a dog. */
  bound?: readonly string[];
};

/** The shelf, as far as the brain asks it. */
export type ShelfLike = {
  readonly cards: readonly RecordLike[];
  /** The whole record. In a browser only those of the page that is open are there. */
  get(is: string, ver?: number): RecordLike | undefined;
};
