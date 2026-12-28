import type { Pattern } from '../../pattern.ts';

/** A pattern as we write it down. `from` says what it stands on (knowledge/patterns.ts). */
export type Written = Omit<
  Pattern,
  'rests' | 'kept' | 'tried' | 'people' | 'kinds' | 'state' | 'since'
> & {
  from: string;
};
