import type { PageLike } from './page.ts';
import { see } from './see.ts';
import { type Asked, suggest } from './suggest.ts';
import { asToldOf } from './taste.ts';
import type { Taste } from './types.ts';

/**
 * What a person's own AI gets to know from us about a page: what it is like, what it holds and doesn't
 * show, and a few possibilities as sparks. Our knowledge in plain sentences, never raw data, and never
 * anything the page itself doesn't hold.
 */
export function brief(page: PageLike, taste?: Taste, asked: Asked = {}): string {
  const seen = see(page, asked.shelf);
  const lines: string[] = [];
  const { goes, mood, loud, full } = asToldOf(seen.card, taste);
  if (goes.length) lines.push(`This page lives around ${goes.slice(0, 3).join(', ')}.`);
  if (mood.length) lines.push(`Its things feel ${mood.join(', ')}.`);
  lines.push(
    `It is ${loud >= 60 ? 'loud' : loud <= 25 ? 'quiet' : 'neither loud nor quiet'} and ${full >= 60 ? 'full' : full <= 20 ? 'nearly empty' : 'has room'}. That may be on purpose: ask before changing it.`,
  );
  const unseen = seen.found.filter((one) => one.traits.has('unseen')).map((one) => one.called);
  if (unseen.length) lines.push(`Known but not shown: ${unseen.slice(0, 5).join(', ')}.`);
  const ideas = suggest(page, taste, 4, asked);
  if (ideas.length) {
    lines.push('Possibilities, not orders. Use one only if it suits what the person wants:');
    for (const idea of ideas) lines.push(`- ${idea.says} ${idea.why}`);
  }
  lines.push(
    'Never tell them which page or taste is better. Ask for their own things instead of inventing any.',
  );
  return lines.join('\n');
}
