import type { GroundName } from './look.ts';
import type { Ground } from './page.ts';

// By itself, because every page that is shown needs it and nothing else about grounds.

/** Grounds with joints, checks and folds that small words would get lost in. */
const DEEP: ReadonlySet<string> = new Set([
  'boards',
  'brick',
  'cracked',
  'crumpled',
  'gingham',
  'shed',
] satisfies GroundName[]);
/** Whether small words standing straight on this ground can't be trusted to be read, and so bring a sheet of the page's paper. */
export function busy(ground: Ground | undefined): 'photo' | 'deep' | undefined {
  if (!ground || ground.sort === 'plain') return undefined;
  if (ground.sort === 'photo') return 'photo';
  return DEEP.has(ground.is ?? '') ? 'deep' : undefined;
}
