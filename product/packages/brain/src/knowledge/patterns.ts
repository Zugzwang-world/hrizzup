import type { Pattern, Rest } from '../pattern.ts';
import { LISTS_AND_FACTS } from './patterns/lists-and-facts.ts';
import type { Written } from './patterns/written.ts';

/**
 * The book of moves as we wrote it: what our own study of pages found people doing, said in general.
 * `from` names what each stands on: r3 is the founder's third rule, c14 the fourteenth finding of the
 * study of composition, anything with a slash one of our elements. Nobody's words or pictures are in it.
 */
function rest(id: string): Rest {
  if (/^r\d+$/.test(id)) return { source: 5, id: `rule/${id.slice(1)}` };
  if (/^c\d+$/.test(id)) return { source: 4, id: `composition/${id.slice(1)}` };
  return { source: 4, id: `element/${id}` };
}

export const PATTERNS: readonly Pattern[] = [LISTS_AND_FACTS].flat().map(
  ({ from, ...written }: Written): Pattern => ({
    ...written,
    rests: from.split(' ').map(rest),
    state: 'on',
    since: 0,
  }),
);
