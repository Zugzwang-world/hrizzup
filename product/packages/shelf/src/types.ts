/**
 * What an element is, as data. The working part of an element is code and lies in its own files; everything a person, our code or
 * a person's own AI may change is listed here. Core elements bring the same record by hand (`plug.json`); the small ones get it
 * from the packer in the private library (`engine/plug/pack.mjs`).
 */

export type Json =
  | null
  | boolean
  | number
  | string
  | readonly Json[]
  | { readonly [name: string]: Json };

/** `name` is what the element's code compares with, so it may be a number. */
export type Choice = { readonly name: string | number | boolean; readonly label: string };

type Said = {
  /** The question a person hears. The builder's panel, the first page and a person's own AI all read it. */
  readonly ask?: string;
  readonly label?: string;
  /** What fills it by itself: name, line, photos, song, place, loves, facts, asked, link; `title`: the title of the list poured in. */
  readonly from?: string;
  readonly need?: true;
};

export type Field = Said &
  (
    | {
        readonly kind: 'text' | 'long_text';
        readonly max: number;
        /** Written in short lines: how long a line and how many of them. */
        readonly line?: number;
        readonly rows?: number;
        readonly default?: string;
      }
    | {
        readonly kind: 'number';
        readonly min?: number;
        readonly max?: number;
        readonly default?: number;
      }
    | { readonly kind: 'boolean'; readonly default?: boolean }
    | { readonly kind: 'date' }
    | { readonly kind: 'link' }
    | { readonly kind: 'colour'; readonly as?: string; readonly default?: string }
    | {
        readonly kind: 'choice';
        readonly options: readonly Choice[];
        readonly default?: Choice['name'];
      }
    | {
        readonly kind: 'file';
        readonly of: 'picture' | 'cut' | 'ink' | 'sound' | 'model';
        /** "2:1": the shape it is shown in. */
        readonly shape?: string;
      }
    | { readonly kind: 'doc'; readonly max?: number }
    | { readonly kind: 'list'; readonly max: number; readonly of: Field }
    | { readonly kind: 'group'; readonly fields: { readonly [name: string]: Field } }
  );

export type Fields = { readonly [name: string]: Field };

/** Where one value of an element's list comes from in a person's list item. */
export type From =
  | string
  | {
      /** A field of the person's item, or several, joined: "the heavy one, 7:30". */
      readonly of: string | readonly string[];
      readonly join?: string;
      /** `upper`, `lower`; `time` finds "7:30" in the words, `number` the first number, `one` wraps it in a list, `short` keeps the first words. */
      readonly as?: 'upper' | 'lower' | 'time' | 'number' | 'one' | 'short';
      /** Stands there when the person's item has nothing. Left out: the field is left out. */
      readonly else?: Json;
    };

/** What a list is about, as far as an element cares (`sortOf` guesses it): what was made, what is loved, what is still missing. */
export const SORTS = [
  'songs',
  'people',
  'sale',
  'places',
  'days',
  'works',
  'loves',
  'words',
  'wanted',
] as const;
export type Sort = (typeof SORTS)[number];

/** How a person's list becomes this element's list, with no AI. */
export type Recipe = {
  /** Its name: `{ "$from": "lists/l_x1", "as": "board" }`. */
  readonly as: string;
  /** Which field it fills: `board`, `words/title`. */
  readonly to: string;
  readonly takes:
    | 'list'
    | 'text'
    | 'picture'
    | 'cut'
    | 'sound'
    | 'link'
    | 'song'
    | 'links'
    | 'pictures';
  /** With fewer it looks empty, with more the rest stays away (and the element says so where it can). */
  readonly least?: number;
  readonly most?: number;
  readonly map?: { readonly [field: string]: From };
  /** Only these sorts of list look meant in it. Left out: any list does. */
  readonly sorts?: readonly Sort[];
  /** What else of the element makes way once this is poured in: `{ "spike": [] }`. What a person put there themselves stays. */
  readonly also?: { readonly [field: string]: Json };
  /** The same for every item. */
  readonly set?: { readonly [field: string]: Json };
  /**
   * The element's own pictures, places, leans. Which one an item gets hangs on its `id`, so it keeps it when others come and go;
   * lists of the same length go together. None is used twice before all are used.
   */
  readonly vary?: { readonly [field: string]: readonly Json[] };
  /** What the person's items must have for it to look meant. */
  readonly needs?: readonly (
    | 'name'
    | 'note'
    | 'price'
    | 'when'
    | 'count'
    | 'picture'
    | 'sound'
    | 'link'
  )[];
  /** Letters a field takes; longer words are cut at a word. */
  readonly long?: { readonly [field: string]: number };
};

/** The widths at which an element may turn from its narrow shape to its wide one. The frame's styles have a rule for each. */
export const TURNS = [480, 540, 560, 600, 620, 640, 700, 720, 760, 820, 960] as const;

export type Size = {
  /** Narrower than this it can't be read. */
  readonly least?: number;
  /** Width divided by height of its box, below and from `turn` pixels of width. Core elements say their height themselves. */
  readonly narrow?: number;
  readonly wide?: number;
  readonly turn?: (typeof TURNS)[number];
  /** Wider than this it stays as wide. */
  readonly most?: number;
  /** It is a page by itself and says how tall it is. */
  readonly page?: true;
  /** May it stand beside something else on a laptop? */
  readonly half?: boolean;
};

/** A file of an element, for the gate (`@hrizzup/shelf/files`). */
export type FileLine = readonly [path: string, bytes: number, sha256: string];

export type ElementRecord = {
  /** `small/eleven-left`, `core/release`, `own/words`. */
  readonly key: string;
  readonly version: number;
  readonly name: string;
  readonly says: string;
  readonly fill: Fields;
  readonly look: Fields;
  /** The least that must be there for it to look good; `titles|items` where either of them is enough. */
  readonly starts: readonly string[];
  /** The words a machine may read as its plain text. */
  readonly about: readonly string[];

  readonly plug?: 1;
  /** One of the library's small elements: it can't redraw while it runs, so a change loads it anew behind itself. */
  readonly small?: true;
  /** `all`: everybody may change it. `look`: a core element, only its look. */
  readonly remix?: 'all' | 'look';
  readonly group?: string;
  readonly suits?: readonly string[];
  readonly job?: readonly string[];
  readonly kind?: string;
  readonly mood?: readonly string[];
  readonly colour?: readonly string[];
  readonly goes?: readonly string[];
  readonly loud?: string;
  readonly era?: string;
  /** What a visitor gets out of it. */
  readonly does?: string;
  readonly size?: Size;
  /** Its ground is see-through: an object, not a scene. */
  readonly clear?: true;
  /** It draws in three dimensions: only one of these starts at a time, and few are awake together. */
  readonly heavy?: true;
  readonly front?: {
    readonly file: string;
    readonly tall?: { readonly phone: number; readonly laptop: number };
    readonly least?: number;
  };
  readonly full?: { readonly file: string };
  readonly print?: { readonly file: string; readonly size?: string };
  /** Its photographs: for a narrow box, for a wide one, the wide one again for a phone's list, and a big one for print. */
  readonly still?: {
    readonly narrow?: string;
    readonly wide?: string;
    readonly small?: string;
    readonly big?: string;
  };
  readonly players?: readonly string[];
  /** Without the person's own pictures it is only right for these: bread, records, a dog. */
  readonly bound?: readonly string[];
  readonly recipes?: readonly Recipe[];
  /** What visitors leave in it: it opens the page's one message box. */
  readonly adds?: readonly string[];
  /** It makes sense only once visitors can do more than look and write, so it isn't offered yet. */
  readonly waits?: true;
  readonly ideas?: readonly string[];
  readonly why?: string;
  /** Two examples, whole: invented people with their words, pictures and look (`{ who, fill, look, files, docs }`), in its folder. */
  readonly samples?: readonly string[];
  /** A core element's photograph shows an invented owner's things: this line stands wherever it, or an example, is shown. */
  readonly example?: string;
  /** Whose photographs, recordings and letters its examples and its own surfaces are made of, where a name has to be named. */
  readonly credits?: readonly {
    readonly who: string;
    readonly url: string;
    readonly note?: string;
    readonly licence: string;
  }[];
  readonly bytes?: number;
};

/** An element on the shelf, short: what the marketplace and the choosing need, without its fields and files. */
export type Card = Pick<
  ElementRecord,
  | 'key'
  | 'version'
  | 'name'
  | 'says'
  | 'group'
  | 'suits'
  | 'job'
  | 'kind'
  | 'mood'
  | 'colour'
  | 'goes'
  | 'loud'
  | 'does'
  | 'size'
  | 'clear'
  | 'heavy'
  | 'still'
  | 'bound'
  | 'remix'
  | 'example'
  | 'waits'
  | 'bytes'
> & {
  /** What can be poured into it: `["list:board", "picture:pictures/wall"]`. */
  readonly pours: readonly string[];
  /** How a person's list goes in, as far as choosing needs it. Left out when no list does. */
  readonly lists?: readonly Pick<Recipe, 'as' | 'to' | 'least' | 'most' | 'needs' | 'sorts'>[];
  /** The same for several of a person's photographs, which have no names yet when they come in. */
  readonly pictures?: readonly Pick<Recipe, 'as' | 'to' | 'least' | 'most' | 'needs'>[];
  /** It looks finished with nothing of theirs in it. */
  readonly whole?: true;
  /** It has a sign for the owner's name, for so many letters. */
  readonly sign?: number;
};
