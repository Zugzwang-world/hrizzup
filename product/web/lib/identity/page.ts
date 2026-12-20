import { isLinkShape, isUsernameShape } from '@hrizzup/core';
import { transaction } from '@hrizzup/db';
import { cache } from 'react';
import { database } from '@/lib/db.ts';
import { PAGE_READ_TIMEOUT_MS } from './timing.ts';

/**
 * Reading a public page for its address (docs/design/pages.md, section 3.1, rules 4 to 6): what an address asks for, and the one
 * read of `identity.public_page` a render makes. Nothing here reads cookies, headers or the query: a page is the same for every
 * visitor, which is what lets Next.js and Vercel keep one copy of it.
 */

export { PAGE_READ_TIMEOUT_MS };

/**
 * What an address asks for, from the two parts Next.js's router hands a page (`/<username>` and `/<username>/<link>`, already
 * decoded):
 *
 * - `{ name, link }`: both parts fit their shapes as they are (`link` is `null` on the root view);
 * - `{ recase }`: both fit once their ASCII capitals are lower-cased, and `recase` is the lower-case address to go to. Only
 *   ASCII letters are lower-cased: `toLowerCase()` would turn a capital `İ` into two characters and so make a name out of
 *   something that was never one;
 * - `{ bad }`: anything else (a space, a character outside letters, digits and underscores, 31 characters, `__`, a link that isn't
 *   a slug). `bad` is the name when the name part fits as it is, so the 404 can carry that name's tag, and `null` otherwise.
 *
 * Pure: it never touches the database.
 */
export type Address =
  | { readonly name: string; readonly link: string | null }
  | { readonly recase: string }
  | { readonly bad: string | null };

/** `Pim` becomes `pim`; every other character stays as it is. */
const lowerAscii = (text: string): string => text.replace(/[A-Z]/g, (c) => c.toLowerCase());

/** Reads an address's two parts. */
export function parseAddress(username: string, link?: string | null): Address {
  const second = link ?? null;
  const nameFits = isUsernameShape(username);
  if (nameFits && (second === null || isLinkShape(second))) return { name: username, link: second };
  const name = lowerAscii(username);
  const slug = second === null ? null : lowerAscii(second);
  if (isUsernameShape(name) && (slug === null || isLinkShape(slug))) {
    return { recase: slug === null ? `/${name}` : `/${name}/${slug}` };
  }
  return { bad: nameFits ? username : null };
}

/** What a page's answer says about one of its views. */
export type PublicLink = { readonly slug: string | null; readonly title: string | null };

/** One element of a found page, as `identity.public_page` answers it. */
export type PublicElement = {
  readonly id: string;
  readonly element: string;
  readonly version: number;
  readonly kind: string;
  readonly settings: unknown;
  readonly layout?: unknown;
};

/** What `identity.public_page(username, link)` answers (a migration's `public_page`; data model, section 8). */
export type PublicPageAnswer =
  | { readonly found: false; readonly reason: 'no_name' | 'no_link' | 'unpublished' }
  | {
      readonly found: false;
      readonly redirect: { readonly username: string; readonly link: string | null };
    }
  | {
      readonly found: true;
      readonly account: {
        readonly id: string;
        readonly kind: string;
        readonly username: string;
        readonly display_name: string;
        readonly listed: boolean;
        readonly claimed: boolean;
      };
      readonly page: { readonly theme: unknown; readonly layout: unknown };
      readonly link: {
        readonly slug: string | null;
        readonly title: string | null;
        readonly listed: boolean;
      };
      readonly links: readonly PublicLink[];
      readonly elements: readonly PublicElement[];
      readonly version: { readonly number: number; readonly published_at: string };
    };

/**
 * One read of `identity.public_page` as nobody (a transaction as the app's role with no account, whose statements may run for
 * `PAGE_READ_TIMEOUT_MS`). No data cache and no Redis: the page's own copy, in Next.js's and Vercel's caches, is the cache. Wrapped in
 * React's `cache()`, so a render's `generateMetadata` and its page share one read.
 *
 * An exception propagates: the page answers 500, which Vercel doesn't cache, and a background refresh keeps the old copy. A read
 * that failed never becomes a "not found".
 */
export const loadPublicPage = cache(
  async (name: string, link: string | null): Promise<PublicPageAnswer> => {
    const pool = database();
    if (!pool) throw new Error('The database is not set up here');
    const result = await transaction(
      pool,
      (client) =>
        client.query<{ answer: PublicPageAnswer }>(
          'select identity.public_page($1, $2) as answer',
          [name, link],
        ),
      { account: null, statementTimeoutMs: PAGE_READ_TIMEOUT_MS },
    );
    const row = result.rows[0];
    if (!row) throw new Error('The database answered nothing for a public page');
    return row.answer;
  },
);
