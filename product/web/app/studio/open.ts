import type { Files, Page } from '@hrizzup/page';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import type { Mine } from '@/components/studio/calls.ts';
import { fetchKnown } from '@/components/studio/known.ts';
import { named } from '@/components/studio/links/names.ts';
import type { Start } from '@/components/studio/open.ts';
import { isTrial, trialId } from '@/components/studio/try/ids.ts';
import { trials } from '@/components/studio/try/starts.ts';
import { siteOrigin, studioEnabled } from '@/lib/env.ts';
import { calls } from '@/lib/studio/calls/index.ts';
import { contextOf, meOf } from '@/lib/studio/handle.ts';
import { Refusal } from '@/lib/studio/refusal.ts';
import { studio } from '@/lib/studio/server.ts';

export type Asked = Promise<Record<string, string | string[] | undefined>>;

export type Opened = {
  id: string;
  start: Start;
  address: string | null;
  signedIn: boolean;
  isGift: boolean;
};

/**
 * What a screen of the studio stands on: the page its address names, or the one that was touched last. Whoever has none is sent to
 * where a page begins, and somebody else's page is nowhere. It asks the same calls as a browser does, so the same rules hold.
 */
export async function opened(asked: Asked): Promise<Opened> {
  if (!studioEnabled()) notFound();
  const { page: want } = await asked;
  if (isTrial(want)) {
    const which = Object.keys(trials).find((one) => trialId(one) === want);
    const start = which === undefined ? undefined : trials[which];
    if (!start) notFound();
    return { id: want, start, address: null, signedIn: false, isGift: false };
  }
  const context = await asking();
  if (!context) redirect('/studio/pages');
  try {
    const id =
      typeof want === 'string' ? want : (await calls['page.mine'].run(context, {})).pages[0]?.id;
    if (!id) redirect('/studio/pages');
    const found = await calls['page.get'].run(context, { id });
    const { page, rev, steps, files, address, sort } = found;
    return {
      id,
      start: { rev, page: page as Page, steps, files: files as Files },
      address,
      signedIn: context.me.account !== null,
      isGift: sort === 'gift',
    };
  } catch (error) {
    if (error instanceof Refusal) notFound();
    throw error;
  }
}

/** How the page others see differs from the one its owner has here. */
export type Behind = {
  /** It is off its address: no link opens it. */
  off: boolean;
  /** Something was changed since it went live. */
  old: boolean;
  /** What others still see that its owner has taken off: somebody who took it off believes that it is gone. */
  gone: string[];
};

/** Null while there is nothing to say. */
export async function behind(id: string): Promise<Behind | null> {
  const context = isTrial(id) ? null : await asking();
  if (!context) return null;
  const { store, me } = context;
  try {
    const { page, rev, live } = await store.pages.get(me, id);
    if (!live) return null;
    if (live.off) return { off: true, old: false, gone: [] };
    const seen = await store.versions.get(me, id, live.v);
    if (seen.rev === rev) return null;
    const here = new Set(page.things.filter((one) => !one.hidden).map((one) => one.id));
    const gone = seen.page.things.filter((one) => !one.hidden && !here.has(one.id));
    await fetchKnown(gone);
    return { off: false, old: true, gone: gone.map((one) => named(seen.page, one).name) };
  } catch (error) {
    if (error instanceof Refusal) return null;
    throw error;
  }
}

/** The one address somebody has for a page of their own. Null when they have none yet, or can have several. */
export async function ownAddress(kind: Page['kind']): Promise<string | null> {
  const context = kind === 'person' ? await asking() : null;
  if (!context?.me.account) return null;
  const all = await context.store.live.mine(context.me);
  return all.find((one) => one.kind === kind)?.name ?? null;
}

/** Whoever is looking, as the calls want to know it, asked once for a screen. Null where nothing is kept yet. */
export const asking = cache(async () => {
  const set = studio();
  if (!set) return null;
  const from = await headers();
  const me = await meOf(from, set);
  // A page can't set a cookie; the next call from the browser keeps the draft for longer.
  return contextOf(set, from, me, () => me.secret ?? '');
});

/** Everything somebody has made, there with the screen itself. Null when it can't be said here: then the browser asks. */
export async function mine(): Promise<readonly Mine[] | null> {
  const context = await asking();
  const answer = context && (await calls['page.mine'].run(context, {}).catch(() => null));
  return answer ? (answer.pages as readonly Mine[]) : null;
}

/** The site's own name in an address people read: `hrizzup.com`. */
export const host = () => new URL(siteOrigin()).host;
