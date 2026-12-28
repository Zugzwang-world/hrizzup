import type { Drawing, Fact, Shot } from './matter.ts';

/** Which of the page's five colours something stands on, or the paper itself. */
export type Tone = 'white' | 'ground' | 'paper' | 'ink' | 'accent' | 'second';

/**
 * A piece of a sheet. Pieces lie in rows and columns; a piece with `grow` takes what the others leave, and the words in it become as
 * large as that room allows. So a sheet fills itself, whatever somebody's name is and however much they have to say.
 *
 * Every measure is in the sheet's own unit: a millimetre on paper.
 */
export type Part = {
  grow?: number;
  /** Its share of the row, in hundredths. */
  share?: number;
} & (
  | {
      is: 'rows' | 'columns';
      parts: Part[];
      gap?: number;
      /** A field of colour, with this much room inside. */
      tone?: Tone;
      pad?: number;
      at?: 'start' | 'end' | 'between';
      across?: 'start' | 'end' | 'stretch';
    }
  /** Letters from edge to edge, each line as large as the width allows, as on a printed poster. `turned` runs up the sheet. */
  | { is: 'poster'; text: string; as?: 'name'; turned?: true }
  /**
   * Words as large as `most` lines allow: with `grow` they fill what is left, else they take at most `tall` and no more than they need.
   * Their letters never pass `top`.
   */
  | { is: 'large'; text: string; most: number; tall?: number; top?: number; as?: 'name' }
  | { is: 'words'; text: string; size: number; soft?: true; strong?: true; as?: 'name' }
  | { is: 'picture'; shot: Shot; whole?: true; round?: true }
  | { is: 'pictures'; shots: Shot[]; columns: number }
  | { is: 'drawing'; drawing: Drawing }
  | {
      is: 'table';
      rows: { when?: string; name: string; note?: string; price?: string }[];
      name: string;
    }
  | { is: 'facts'; facts: Fact[]; size: number; beside?: true }
  | { is: 'code'; wide: number }
  | { is: 'address'; size: number; scan?: true }
  | { is: 'tabs'; many: number; tall: number }
  | { is: 'line' }
  /** "made on Hrizzup", small. */
  | { is: 'made' }
);

export type Sheet = {
  /** Which way of laying it out this is; two sheets with different ones never look alike. */
  way: string;
  tone: Tone;
  /** From the edge of the paper to the field of colour, and from there to what lies on it. */
  edge: number;
  pad: number;
  gap: number;
  parts: Part[];
};

/**
 * The height that what grows keeps however full a sheet is, as a share of the sheet's own: before the name shrinks to a dash, the
 * words around it are set smaller, down to `SMALLEST` of their size.
 */
export const KEEPS: Partial<Record<Part['is'], number>> = {
  poster: 0.24,
  large: 0.14,
  picture: 0.24,
  pictures: 0.3,
  drawing: 0.24,
  table: 0.3,
};
export const SMALLEST = { flyer: 0.6, card: 0.75, share: 0.6, square: 0.6 } as const;

export type Size = { wide: number; tall: number };

export const SIZES = {
  flyer: { wide: 210, tall: 297 },
  card: { wide: 85, tall: 55 },
  share: { wide: 200, tall: 105 },
  square: { wide: 180, tall: 180 },
} as const satisfies Record<string, Size>;
export type What = keyof typeof SIZES;
