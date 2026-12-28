import { waitUntil } from '@vercel/functions';
import { hereOf } from '../door/record.ts';
import { type Quick, revOf, type Seen } from './quick.ts';
import type { Me, Since, Store } from './store.ts';

/**
 * What a page's screens ask for all the time: every 700 ms while two are open or an AI is there. Whoever the store let through in the
 * last ten seconds is told "nothing new" without asking it again, as long as the newest revision is known. Everybody else goes to the
 * store first, so a stranger never learns anything about a page.
 */
const KNOWN_FOR = 10_000;
const KNOWN_MOST = 5_000;
const known = new Map<string, number>();
const nameOf = (me: Me, page: string) => `${page} ${me.account} ${me.secret}`;

function isKnown(name: string): boolean {
  return (known.get(name) ?? 0) > Date.now();
}
function know(name: string) {
  // Oldest first, so what is over goes first.
  known.delete(name);
  known.set(name, Date.now() + KNOWN_FOR);
  if (known.size > KNOWN_MOST) known.delete(known.keys().next().value as string);
}

/** A page has a newer revision. Nobody waits for this note: if it is lost, the store is asked again within ten seconds. */
export function tellRev(quick: Quick | null, page: string, rev: number): void {
  if (quick) waitUntil(quick.raise(revOf(page), rev, KNOWN_FOR));
}

export async function newsFor(
  { store, me, quick }: { store: Store; me: Me; quick: Quick | null },
  { id, rev, screen }: { id: string; rev: number; screen: string },
): Promise<Omit<Since, 'files'> & Partial<Since> & { here: ReturnType<typeof hereOf> }> {
  const name = nameOf(me, id);
  const here = (seen: Seen) => (quick ? hereOf(quick, id, me, seen) : { screens: 1 });
  const alone: Seen = { screens: 1, ai: null, rev: null };
  const nothing = { rev, steps: [] };
  if (quick && isKnown(name)) {
    const seen = await quick.seen(id, screen);
    if (seen.rev === rev) return { ...nothing, here: here(seen) };
    const news = await store.steps.since(me, id, rev);
    if (seen.rev !== news.rev) tellRev(quick, id, news.rev);
    return { ...(news.rev === rev ? nothing : news), here: here(seen) };
  }
  const news = await store.steps.since(me, id, rev);
  know(name);
  tellRev(quick, id, news.rev);
  const seen = (await quick?.seen(id, screen)) ?? alone;
  return { ...(news.rev === rev ? nothing : news), here: here(seen) };
}
