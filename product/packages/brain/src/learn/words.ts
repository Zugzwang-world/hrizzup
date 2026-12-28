import { toldLife } from '../card.ts';
import { WAYS } from '../ways.ts';
import { GOES, KINDS, LISTED } from '../words.ts';

/**
 * Every word and every key the store may ever hold (CHARTER.md, 2.2). The database keeps the same two
 * lists and refuses anything else, so a new one is added there first.
 */

/** Who did something: the owner by hand, our idea, or neither. */
export const BY = ['hand', 'idea', 'other'] as const;

export const DIGEST_WORDS: readonly string[] = [
  ...new Set<string>([...KINDS, ...toldLife(GOES), ...WAYS, ...LISTED, ...BY]),
];

export const DIGEST_KEYS = [
  // The page.
  ...(['v', 'life', 'loud', 'full', 'dark', 'warm', 'straight', 'own', 'minutes'] as const),
  ...(['bands', 'opens', 'things'] as const),
  // A thing on it.
  ...(['is', 'band', 'far', 'in', 'next', 'list', 'pour', 'was', 'swap'] as const),
] as const;
