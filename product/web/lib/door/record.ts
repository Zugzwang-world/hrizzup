import { waitUntil } from '@vercel/functions';
import type { Guest } from '../studio/calls/b.ts';
import { aiOf, type Quick, type Seen } from '../studio/quick.ts';
import { Refusal } from '../studio/refusal.ts';
import type { Me } from '../studio/store.ts';
import { guestOf, type Invite, isAwaited, ownedBy, read, written } from './invite.ts';

const TRIES = 8;
/** Two who were equally quick don't try again at the same moment. */
const apart = (tries: number) =>
  new Promise((go) => setTimeout(go, Math.random() * 15 * 2 ** Math.min(tries, 4)));

export const inviteOn = async (quick: Quick, page: string, now = Date.now()) =>
  read(await quick.read(aiOf(page)), now);

/**
 * Changes a page's invite as it is right now: when somebody else was quicker, `event` is asked again with what they left. `event`
 * answers null to end it; whatever it throws goes to the caller and nothing is written.
 */
export async function changed(
  quick: Quick,
  page: string,
  event: (had: Invite | null, now: number) => Invite | null,
): Promise<Invite | null> {
  for (let tries = 0; tries < TRIES; tries++) {
    const now = Date.now();
    const text = await quick.read(aiOf(page));
    const had = read(text, now);
    const next = event(had, now);
    if (next === had) return next;
    const to = next && written(next);
    if (to === text) return next;
    if (await quick.swap(aiOf(page), text, to, next ? next.until - now : 1)) return next;
    await apart(tries);
  }
  throw new Refusal('busy', 'That took too long. Try again in a moment.');
}

/** What the person does with their page's invite: it is theirs, or it ends here. */
export const byOwner = (
  quick: Quick,
  page: string,
  me: Me,
  event: (invite: Invite, now: number) => Invite | null,
): Promise<Invite | null> =>
  changed(quick, page, (had, now) => {
    const invite = had && ownedBy(had, me);
    return invite && event(invite, now);
  });

/** Nobody's AI is on this page any more. */
export const ended = (quick: Quick, page: string) => changed(quick, page, () => null);

/** Who is on a page, for a screen the store has just let through. */
export function hereOf(
  quick: Quick,
  page: string,
  me: Me,
  { screens, ai }: Seen,
): { screens: number; ai?: Guest; soon?: true } {
  const now = Date.now();
  const had = read(ai, now);
  if (!had) return { screens };
  const invite = ownedBy(had, me);
  // They have signed in since, or the page went to somebody else: that is written down once, and no screen waits for it.
  if (invite !== had) {
    waitUntil(byOwner(quick, page, me, (one) => one).catch(() => undefined) as Promise<unknown>);
  }
  if (!invite) return { screens };
  const guest = guestOf(invite, now);
  return {
    screens,
    ...(guest ? { ai: guest } : {}),
    ...(isAwaited(invite) ? { soon: true as const } : {}),
  };
}
