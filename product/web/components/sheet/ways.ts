import type { Band, Thing } from '@hrizzup/page';

/**
 * The ways a band can lie, one row each (the rules that need code; what each looks like is `sheet.css`, under the same name). A new
 * way is a new row here and a new block there, and nothing else in the sheet asks which way a band lies.
 */
export type WayRule = {
  /** What a person reads in the studio. */
  says: string;
  /** How many columns it has on a laptop, for a number of cells and the owner's own wish. */
  columns: (cells: number, wide: Band['wide']) => number;
  /** Whether it can hold more than one column's worth beside each other at all. */
  beside: boolean;
};

const one = () => 1;

export const ways: Record<Band['way'], WayRule> = {
  one: { says: 'One under another', columns: one, beside: false },
  side: {
    says: 'Side by side',
    columns: (cells, wide) => Number(wide) || Math.min(Math.max(cells, 1), 2),
    beside: true,
  },
  grid: {
    says: 'A grid',
    columns: (cells, wide) => Number(wide) || (cells === 2 || cells === 4 ? 2 : 3),
    beside: true,
  },
  strip: { says: 'In rows, to look through', columns: one, beside: true },
  list: { says: 'A plain list', columns: one, beside: false },
  full: { says: 'The whole screen', columns: one, beside: false },
  free: { says: 'Loose, anywhere', columns: one, beside: false },
};

/** Own things small enough to lie two beside each other on a phone. An element never is: it needs 280 px. */
const HALF = new Set(['own/picture', 'own/cut', 'own/ink', 'own/player', 'own/sound']);
export const halfOnPhone = (thing: Pick<Thing, 'is' | 'span'>): boolean =>
  HALF.has(thing.is) && (thing.span ?? 1) < 2;
