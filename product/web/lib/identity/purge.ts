import type { identity } from '@hrizzup/api';
import { dangerouslyDeleteByTag, waitUntil } from '@vercel/functions';
import { revalidateTag } from 'next/cache';
import { acctTag, DIRECTORY_TAG, nameTag } from './tags.ts';

/**
 * Clearing a public page's copies the moment a write changes what visitors see (docs/design/pages.md, section 3.2; data model,
 * section 4.12). The database's write answers its `purge` list (an account, its names, whether the lists change); each write call
 * runs `purgePublicPages` after `transaction()` has returned, so after the commit, never inside it.
 *
 * - **On Vercel:** one `dangerouslyDeleteByTag` call with every tag, awaited (it deletes: the next request renders; the
 *   `invalidateByTag` that `refreshEdge` uses would let the next visitor see the old page). On a failure (a throw, the 429 of
 *   Vercel's purge limit included) it waits 200 ms and tries again, then 1,000 ms and tries once more. The first success is
 *   `updated`; three failures are logged and are `within_an_hour`, which every copy ends within anyway.
 * - **Then, once more, 5 seconds later,** in `waitUntil`, never retried: it clears a copy that a render which read the database
 *   before the commit stored after the first purge. Such a render took its snapshot before the commit and reads for at most
 *   `PAGE_READ_TIMEOUT_MS`, so 5 seconds leaves it 2 to draw and store.
 * - **Off Vercel** (`next start` on this Mac, the tests): `revalidateTag(tag, { expire: 0 })` for each tag, then `updated`.
 *   (`next dev` caches no page.) Next runs it after the response has gone, so it can't be retried; that is why Vercel's own is used there.
 * - **No tags** (nothing visitors see changed): `unchanged`, and no call at all.
 */

/** How long after the write the second purge waits: after any render that read before the commit has stored its copy. */
export const SECOND_PURGE_MS = 5000;

/** The waits before the second and the third try of the first purge. */
export const RETRY_WAITS_MS = [200, 1000] as const;

/** What a write's answer says to clear: `{ account, names, directory }`, as the database's `purge`. */
export type Purge = {
  account: string | null;
  names: readonly string[];
  directory: boolean;
};

export type PublicPage = identity.PublicPage;

/** Every tag a purge clears: the account's, each name's and the lists', sorted, each once. */
export function purgeTags(purge: Purge): string[] {
  const tags = new Set<string>();
  if (purge.account !== null) tags.add(acctTag(purge.account));
  for (const name of purge.names) tags.add(nameTag(name));
  if (purge.directory) tags.add(DIRECTORY_TAG);
  return [...tags].sort();
}

/** What the purge reaches out to; each is Vercel's or Next's own unless a test gives its own. */
export type PurgeDeps = {
  onVercel: boolean;
  deleteByTag: (tags: string[]) => Promise<void>;
  revalidate: (tag: string) => void;
  later: (work: Promise<unknown>) => void;
  sleep: (ms: number) => Promise<void>;
  log: (message: string, detail: Record<string, unknown>) => void;
};

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The real ones. */
export function realPurgeDeps(
  env: Readonly<Record<string, string | undefined>> = process.env,
): PurgeDeps {
  return {
    onVercel: Boolean(env.VERCEL),
    deleteByTag: (tags) => dangerouslyDeleteByTag(tags),
    revalidate: (tag) => revalidateTag(tag, { expire: 0 }),
    later: (work) => waitUntil(work),
    sleep,
    log: (message, detail) => console.error(message, detail),
  };
}

/** An error's message, for the log: never the error itself, whose text might quote more. */
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Clears the public pages a write changed, and says whether visitors see it now: `updated`, `within_an_hour` (the edge didn't
 * take the purge) or `unchanged` (nothing to clear).
 */
export async function purgePublicPages(
  purge: Purge,
  deps: PurgeDeps = realPurgeDeps(),
): Promise<PublicPage> {
  const tags = purgeTags(purge);
  if (tags.length === 0) return 'unchanged';
  if (!deps.onVercel) {
    for (const tag of tags) deps.revalidate(tag);
    return 'updated';
  }
  let cleared = false;
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_WAITS_MS.length && !cleared; attempt++) {
    if (attempt > 0) await deps.sleep(RETRY_WAITS_MS[attempt - 1] as number);
    try {
      await deps.deleteByTag(tags);
      cleared = true;
    } catch (error) {
      lastError = error;
    }
  }
  if (!cleared) {
    deps.log('identity purge failed', { tags, message: messageOf(lastError) });
  }
  deps.later(
    deps
      .sleep(SECOND_PURGE_MS)
      .then(() => deps.deleteByTag(tags))
      .catch((error) => {
        deps.log('identity second purge failed', { tags, message: messageOf(error) });
      }),
  );
  return cleared ? 'updated' : 'within_an_hour';
}
