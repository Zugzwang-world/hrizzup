/**
 * The page document as this package reads it (format 2, `@hrizzup/page`). Only its shape: what it says about a page is
 * `@hrizzup/page`'s to say.
 */
export type Json =
  | null
  | boolean
  | number
  | string
  | readonly Json[]
  | { readonly [name: string]: Json | undefined };
export type Obj = { readonly [name: string]: Json | undefined };

export type Dials = { night: number; messy: number; loud: number; worn: number };
export type Five = readonly [string, string, string, string, string];
export type GroundSort = 'plain' | 'photo' | 'paper' | 'cloth' | 'wood' | 'wall' | 'sky';
export type Ground = { sort: GroundSort; is?: string; file?: string; scale?: number };
export type Light = 'day' | 'dusk' | 'night' | 'hour';
export type TextFace =
  | 'grotesk'
  | 'serif'
  | 'slab'
  | 'mono'
  | 'round'
  | 'narrow'
  | 'typewriter'
  | 'news';
export type Tie = 'bare' | 'tape' | 'pin' | 'frame' | 'clip' | 'stitch';
export type Look = {
  ground: Ground;
  colours: [string, string, string, string, string];
  light: Light;
  letters: { way: string; set: string; ink?: string; shade?: string };
  hand: string;
  text: TextFace;
  tie: Tie;
  dials: Dials;
};
export type Box = { x: number; y: number; w: number; h: number; r: number };
export type Way = 'one' | 'side' | 'grid' | 'strip' | 'list' | 'full' | 'free';
export type Band = {
  id: string;
  room: string;
  way: Way;
  wide?: 2 | 3 | 4;
  air?: 'close' | 'normal' | 'far';
  edge?: 'page' | 'window';
  ground?: Ground;
  tall?: number;
  title?: string;
  hidden?: true;
};
export type Thing = {
  id: string;
  band: string;
  is: string;
  ver: number;
  fill: Json;
  look: Json;
  span?: 1 | 2 | 3 | 4;
  at?: { phone: Box; wide?: Box };
  tie?: Tie;
  back?: { words?: string; picture?: string };
  does?: { open?: string; power?: string };
  from?: { page?: string; remix?: string; by?: string };
  tone?: Partial<Dials>;
  hidden?: true;
};
export type Item = {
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
export type List = { id: string; name: string; items: Item[] };
export type Facts = {
  for?: string[];
  loves?: string[];
  hours?: { zone: string; week: [string, string][][]; note?: string };
  place?: { words: string; city?: string; country?: string; map?: string };
  phone?: string;
  mail?: string;
  links?: { id: string; to: string; says: string }[];
  song?: { link: string; title: string; by?: string; cover?: string };
};
export type Page = {
  v: 2;
  kind: 'person' | 'business' | 'organisation';
  name: string;
  line: string;
  facts: Facts;
  lists: List[];
  look: Look;
  rooms: { id: string; word: string; name: string }[];
  bands: Band[];
  things: Thing[];
  open: boolean;
  gift?: { to: string; from: string; words?: string; day?: string };
};

export type Op =
  | { do: 'set'; at: string; to: Json }
  | { do: 'cut'; at: string }
  | { do: 'add'; in: string; one: { id: string } & Obj; after?: string | null }
  | { do: 'drop'; in: string; id: string }
  | { do: 'move'; in: string; id: string; after: string | null };

/** What every function here gives: the changes, and the line a person reads in the history. */
export type Move = { readonly ops: readonly Op[]; readonly says: string };
