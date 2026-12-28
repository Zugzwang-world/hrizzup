import type { Json, List } from './types.ts';

/**
 * What the shelf knows of one element (`plug.json` and what its note adds). It lives here because the check on a page, pouring and
 * the words of a page read it; `@hrizzup/shelf` holds the records themselves.
 */
export type ElementRecord = {
  key: string;
  version: number;
  plug: 1;
  name: string;
  says: string;
  /** What may be changed when it is remixed. A core element: only its look. */
  remix: 'look' | 'all';
  fill: Fields;
  look: Fields;
  front?: { file: string; tall?: { phone: number; laptop: number }; least?: number };
  full?: { file: string };
  print?: { file: string; size: string };
  suits?: string[];
  /** Fields it can't live without. With less it isn't shown in public. */
  starts?: string[];
  /** The words a machine may read as this element's plain text: `fill.title`, `fill.tracks.*.name`. */
  about?: string[];
  players?: string[];
  recipes?: { [as: string]: Recipe };
  /** Words from the library's own lists. */
  kind?: string;
  mood?: string[];
  colour?: string[];
  loud?: number;
  job?: string[];
  goes?: string[];
  /** In px: the least and most width it looks right at, and whether it may stand beside something. */
  size?: { least?: number; most?: number; half?: boolean };
  ideas?: { says: string; sort?: 'look' | 'use'; moves?: Json[] }[];
  why?: string;
  /** It needs what visitors do, so it can't be put on a page yet. */
  waits?: boolean;
  /** The first-day words of each field, until the person has written their own. */
  first?: { [field: string]: Json };
  stills?: { file: string; wide: number; tall: number; cut?: boolean }[];
  files?: { path: string; bytes: number; sha256: string; type?: string }[];
  /** Bytes before anybody touches it, without the person's own files. */
  weighs?: number;
};

export type Fields = { [name: string]: Field };

type Asked = {
  /** The question a person hears. */
  ask?: string;
  label?: string;
  /** Which answer of the first questions can fill it. */
  from?: string;
  default?: Json;
  /** The thing says nothing without it. */
  need?: true;
};

export type Field = Asked &
  (
    | { kind: 'text' | 'long_text'; max?: number }
    | { kind: 'number'; min?: number; max?: number; step?: number }
    | { kind: 'boolean' }
    | { kind: 'choice'; options: { name: string; label?: string }[] }
    | { kind: 'date' }
    | { kind: 'link' }
    | { kind: 'colour'; as?: string }
    | { kind: 'file'; of: 'picture' | 'cut' | 'ink' | 'sound' | 'model' }
    | { kind: 'doc'; max?: number }
    | { kind: 'list'; of: Field; max?: number }
    | { kind: 'group'; fields: Fields }
  );

/** What can be taken out of a list's item. */
export type ItemField = Exclude<keyof List['items'][number], 'id'>;

/**
 * How a list becomes an element's list: for each of the element's fields, which of the item's goes in. `yes` and `no` write a word for
 * something that is only on or off ("gone" for what is sold out). Every poured item keeps its id, so a link can hide it alone.
 */
export type Recipe = {
  /** The element's field the list goes into: `rows`. */
  into?: string;
  give: { [field: string]: ItemField | { take: ItemField; max?: number; yes?: Json; no?: Json } };
  least?: number;
  /** How many it takes. The rest is left out, never squeezed in. */
  most?: number;
};

/** Where records are looked up. `@hrizzup/shelf`'s `shelf` is one; a test can hand in its own. */
export type Records = { get(is: string, ver: number): ElementRecord | undefined };
