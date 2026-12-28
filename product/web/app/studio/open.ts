import type { Files, Page } from '@hrizzup/page';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import type { Mine } from '@/components/studio/calls.ts';
import { fetchKnown } from '@/components/studio/known.ts';
import { named } from '@/components/studio/links/names.ts';
import type { Start } from '@/components/studio/open.ts';
import { isTrial, trialId } from '@/components/studio/try/ids.ts';
import { starts } from '@/components/studio/try/starts.ts';
import { siteOrigin, studioEnabled } from '@/lib/env.ts';
import { calls } from '@/lib/studio/calls/index.ts';
import { meOf } from '@/lib/studio/handle.ts';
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
    const which = Object.keys(starts).find((one) => trialId(one) === want);
    const start = which === undefined ? undefined : starts[which];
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

/** What was changed since the page went live, for the screens that speak of what others see. */
export type Behind = { gone: string[] };

/**
 * Whether visitors see an older page than its owner, and what they still see that the owner has taken off: somebody who took it off
 * believes that it is gone. Null while there is nothing to say.
 */
export async function behind(id: string): Promise<Behind | null> {
  const context = isTrial(id) ? null : await asking();
  if (!context) return null;
  const { store, me } = context;
  try {
    const { page, rev, live } = await store.pages.get(me, id);
    if (!live) return null;
    const seen = await store.versions.get(me, id, live.v);
    if (seen.rev === rev) return null;
    const here = new Set(page.things.filter((one) => !one.hidden).map((one) => one.id));
    const gone = seen.page.things.filter((one) => !one.hidden && !here.has(one.id));
    await fetchKnown(gone);
    return { gone: gone.map((one) => named(seen.page, one).name) };
  } catch (error) {
    if (error instanceof Refusal) return null;
    throw error;
  }
}

/** Whoever is looking, as the calls want to know it. Null where nothing is kept yet. */
async function asking() {
  const set = studio();
  if (!set) return null;
  const me = await meOf(await headers(), set);
  // A page can't set a cookie; the next call from the browser keeps the draft for longer.
  return { ...set, me, origin: siteOrigin(), own: () => me.secret ?? '' };
}

/** Everything somebody has made, there with the screen itself. Null when it can't be said here: then the browser asks. */
export async function mine(): Promise<readonly Mine[] | null> {
  const context = await asking();
  const answer = context && (await calls['page.mine'].run(context, {}).catch(() => null));
  return answer ? (answer.pages as readonly Mine[]) : null;
}

/** The site's own name in an address people read: `hrizzup.com`. */
export const host = () => new URL(siteOrigin()).host;
