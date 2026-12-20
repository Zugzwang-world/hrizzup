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
 * How long every identity answer's copy lives (docs/design/pages.md, section 3.1, rule 5): an hour, for a found page, a missing page,
 * a redirect and an address that can't be a page alike. It is the site's `expireTime` (`next.config.ts`, 3,600), so no answer
 * carries `stale-while-revalidate`: Next.js sends `s-maxage=<life>, stale-while-revalidate=<expireTime - life>` and the second part is
 * 0 only when the life is the `expireTime`. A copy past its life, or one a purge knocked out, can then be refreshed only in the
 * foreground, which closes the one documented way a copy is served `STALE` (docs/design/pages-preview.md, section C.2).
 * `tags.test.ts` holds the two equal.
 */
export const PAGE_LIFE_SECONDS = 3600;

/**
 * Hands a page's tags to the copies of the page (docs/design/pages.md, section 3.1, rule 4; facts 3 and 4), and gives them their
 * life, `PAGE_LIFE_SECONDS`. Called once in a render, before the page answers or throws `notFound()`, `redirect()` or
 * `permanentRedirect()`:
 *
 * - A constant `unstable_cache` entry, awaited during the render, adds its `tags` to Next.js's own entry for the page (the
 *   `x-next-cache-tags` of the answer, which a purge by tag clears) and its `revalidate` as the entry's life, for a 404 or a
 *   redirect as for a page. It never holds data: its function answers `true`, and the tags are in its key so each page has its
 *   own entry. It is a server data-cache entry all the same (section 13, change 9), and the same purge clears it.
 * - `addCacheTag` (from `@vercel/functions`) hands the same tags to Vercel's edge copy; off Vercel it does nothing.
 *
 * This is the only `unstable_cache` in the website (`static.test.ts` holds it to that). With no tags it does nothing: the answer
 * has nothing to clear, and the route's own `revalidate` (3,600) is its life.
 */
export async function tagPage(tags: readonly string[]): Promise<void> {
  if (tags.length === 0) return;
  await unstable_cache(async () => true, ['identity-page', ...tags], {
    tags: [...tags],
    revalidate: PAGE_LIFE_SECONDS,
  })();
  await addCacheTag([...tags]);
}
