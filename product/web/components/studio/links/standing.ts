import { says } from '@/content/words/studio.ts';
import { linkWords } from '@/content/words/studio-links.ts';
import type { Link } from '../calls.ts';
import { dayOf } from '../days.ts';
import { isTrial } from '../try/ids.ts';

export const nameOf = (link: Link) => (link.sort === 'main' ? linkWords.main : link.name);
export const isOver = (link: Link) => Boolean(link.ends && Date.parse(link.ends) <= Date.now());

/** Whom a link opens for, in one line. */
export function stands(link: Link, page: string): string {
  if (link.off) return linkWords.closed;
  if (isOver(link)) return linkWords.ended;
  if (!link.address) return isTrial(page) ? says.trial.noAddress : linkWords.notLive;
  if (link.ends) return linkWords.ends(dayOf(link.ends));
  return link.sort === 'main' ? linkWords.mainSays : linkWords.privateSays;
}
