/**
 * A person's or a place's whole page: one JSON document, format 2. Plain types, so the browser, the server and the tests can use
 * them without pulling in the schemas (`schema.ts` holds the same shapes as zod, and a test keeps the two equal).
 */

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** `f_` and 16 letters or digits. */
export type FileId = string;

export type Kind = 'person' | 'business' | 'organisation';

export type Page = {
  v: 2;
  kind: Kind;
  name: string;
  line: string;
  facts: Facts;
  lists: List[];
  look: Look;
  rooms: Room[];
  bands: Band[];
  things: Thing[];
  open: boolean;
  gift?: Gift;
};

export type Room = { id: string; word: string; name: string };

export type Gift = { to: string; from: string; words?: string; day?: string };

export type Way = 'one' | 'side' | 'grid' | 'strip' | 'list' | 'full' | 'free';

export type Band = {
  id: string;
  /** `''` is the front page. */
  room: string;
  way: Way;
  wide?: 2 | 3 | 4;
  air?: 'close' | 'normal' | 'far';
  edge?: 'page' | 'window';
  ground?: Look['ground'];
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
  tie?: Look['tie'];
  back?: { words?: string; picture?: FileId };
  does?: { open?: string; power?: string };
  from?: { page?: string; remix?: string; by?: string };
  tone?: Partial<Look['dials']>;
  hidden?: true;
};

export type Box = { x: number; y: number; w: number; h: number; r: number };

export type Facts = {
  for?: string[];
  loves?: string[];
  hours?: { zone: string; week: [string, string][][]; note?: string };
  place?: { words: string; city?: string; country?: string; map?: string };
  phone?: string;
  mail?: string;
  links?: { id: string; to: string; says: string }[];
  song?: { link: string; title: string; by?: string; cover?: FileId };
};

export type List = { id: string; name: string; items: Item[] };

export type Item = {
  id: string;
  name: string;
  note?: string;
  price?: string;
  when?: string;
  count?: number;
  picture?: FileId;
  sound?: FileId;
  link?: string;
  off?: boolean;
};

export type Look = {
  ground: {
    sort: 'plain' | 'photo' | 'paper' | 'cloth' | 'wood' | 'wall' | 'sky';
    is?: string;
    file?: FileId;
    scale?: number;
  };
  /** Ground, paper, ink, accent, second accent. */
  colours: [string, string, string, string, string];
  light: 'day' | 'dusk' | 'night' | 'hour';
  letters: { way: string; set: string; ink?: string; shade?: string };
  hand: string;
  text: 'grotesk' | 'serif' | 'slab' | 'mono' | 'round' | 'narrow' | 'typewriter' | 'news';
  tie: 'bare' | 'tape' | 'pin' | 'frame' | 'clip' | 'stitch';
  dials: { night: number; messy: number; loud: number; worn: number };
};

export type Op =
  | { do: 'set'; at: string; to: Json }
  | { do: 'cut'; at: string }
  | { do: 'add'; in: string; one: { id: string } & { [key: string]: Json }; after?: string | null }
  | { do: 'drop'; in: string; id: string }
  | { do: 'move'; in: string; id: string; after: string | null };

export type Who = 'hand' | 'code' | 'ai';
export type By = { who: Who; name?: string };

export type Step = {
  n: number;
  ref: string;
  by: By;
  says: string;
  ops: Op[];
  back: Op[];
  of?: string;
  undoes?: number;
  at: string;
};

/** The facts of one file, which travel beside the page. */
export type FileFacts = {
  id: FileId;
  sort: 'picture' | 'cut' | 'ink' | 'sound' | 'model';
  wide?: number;
  tall?: number;
  colours?: string[];
  small?: string;
  seconds?: number;
  bytes: number;
  url: string;
  sizes?: [number, string][];
};
export type Files = { [id: FileId]: FileFacts };

/** One of a page's links: what it shows, and who can open it. */
export type Link = {
  id: string;
  name: string;
  sort: 'main' | 'private';
  code?: string;
  shows: Shows;
  ends?: string;
  off?: boolean;
  made: string;
};

/**
 * What a link takes out. `hide` holds band ids, thing ids, `thingId/itemId` for one item inside a thing (for `own/facts` the item is
 * the fact's name, as in `t_8k2m1p9q/phone`), and `facts/<name>` for one fact wherever it stands. `rooms` names the further pages it
 * shows; null or left out shows them all. The front page is always there.
 */
export type Shows = { hide: string[]; rooms?: string[] | null };
