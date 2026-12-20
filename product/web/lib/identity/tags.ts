import { addCacheTag } from '@vercel/functions';
import { unstable_cache } from 'next/cache';

/**
 * The cache tags of an identity page (data model, section 4.12; docs/design/pages.md, section 3): every copy of a page, at the edge
 * and in Next's own cache, carries the tag of its account and the tag of the name it was asked at, so a change clears the
 * copies it makes stale, and only those.
 *
 * - `identity:name:<name>`: every copy served at a username, and a cached "not found" or a redirect for that name;
 * - `identity:acct:<account id>`: every copy of the account's page, at any of its names;
 * - `identity:directory` (P1.5): the public lists, which don't exist yet.
 *
 * A tag is at most 256 bytes, case-sensitive and holds no comma (Vercel): a username is at most 30 characters of
 * letters, digits and underscores, and an ID is 36, so every tag fits.
 */

/** The tag every copy served at a username carries. */
export function nameTag(name: string): string {
  return `identity:name:${name}`;
}

/** The tag every copy of an account's page carries, whatever name it was asked at. */
export function acctTag(accountId: string): string {
  return `identity:acct:${accountId}`;
}

/** The tag of the public lists (P1.5): changed when an account enters or leaves them. */
export const DIRECTORY_TAG = 'identity:directory';

/**
 * How long a page's copy lives, by what it answered (docs/design/pages.md, section 3.1): a found page for an hour, every
 * other answer (a missing page, a redirect) for a minute. The site's `expireTime` (3,600) is the longest any copy may stay.
 */
export const PAGE_LIFE_SECONDS = 3600;
export const MISSING_LIFE_SECONDS = 60;

/**
 * Hands a page's tags, and its life, to the copies of the page (docs/design/pages.md, section 3.1, rule 4; facts 3 and 4). Called
 * once in a render, before the page answers or throws `notFound()`, `redirect()` or `permanentRedirect()`:
 *
 * - A constant `unstable_cache` entry, awaited during the render, adds its `tags` to Next.js's own entry for the page (the
 *   `x-next-cache-tags` of the answer, which a purge by tag clears) and its `revalidate` as the entry's life, for a 404 or a
 *   redirect as for a page. It never holds data: its function answers `true`, and the tags are in its key so each page has its
 *   own entry. It is a server data-cache entry all the same (section 13, change 9), and the same purge clears it.
 * - `addCacheTag` (from `@vercel/functions`) hands the same tags to Vercel's edge copy; off Vercel it does nothing.
 *
 * This is the only `unstable_cache` in the website (`static.test.ts` holds it to that). With no tags, only the life is set.
 */
export async function tagPage(tags: readonly string[], life: number): Promise<void> {
  await unstable_cache(async () => true, ['identity-page', String(life), ...tags], {
    tags: [...tags],
    revalidate: life,
  })();
  if (tags.length > 0) await addCacheTag([...tags]);
}
