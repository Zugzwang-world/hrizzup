import { isLinkShape, isUsernameShape } from '@hrizzup/core';
import { transaction } from '@hrizzup/db';
import { cache } from 'react';
import { database } from '@/lib/db.ts';
import type { DirectoryAnswer, PublicPageAnswer } from './answer.ts';
import { PAGE_READ_TIMEOUT_MS } from './timing.ts';

/**
 * Reading a public page for its address (docs/design/pages.md, section 3.1, rules 4 to 6): what an address asks for, and the one
 * read of `identity.public_page` a render makes. Nothing here reads cookies, headers or the query: a page is the same for every
 * visitor, which is what lets Next.js and Vercel keep one copy of it.
 */

export type {
  DirectoryAnswer,
  PublicElement,
  PublicLink,
  PublicPageAnswer,
} from './answer.ts';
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

/**
 * One read of `identity.public_page` as nobody (a transaction as the app's role with no account, whose statements may run for
 * `PAGE_READ_TIMEOUT_MS`). No data cache and no Redis: the page's own copy, in Next.js's and Vercel's caches, is the cache.
 * Every form of a page reads through this (the page, its Markdown text, the API's and MCP's reads), so each is one read as
 * nobody with the same limit.
 *
 * An exception propagates: the page answers 500, which Vercel doesn't cache, and a background refresh keeps the old copy. A read
 * that failed never becomes a "not found".
 */
export async function readPublicPage(name: string, link: string | null): Promise<PublicPageAnswer> {
  const pool = database();
  if (!pool) throw new Error('The database is not set up here');
  const result = await transaction(
    pool,
    (client) =>
      client.query<{ answer: PublicPageAnswer }>('select identity.public_page($1, $2) as answer', [
        name,
        link,
      ]),
    { account: null, statementTimeoutMs: PAGE_READ_TIMEOUT_MS },
  );
  const row = result.rows[0];
  if (!row) throw new Error('The database answered nothing for a public page');
  return row.answer;
}

/**
 * `readPublicPage`, wrapped in React's `cache()`, so a render's `generateMetadata` and its page share one read. For the page only:
 * the other forms are not React renders.
 */
export const loadPublicPage = cache(readPublicPage);

/**
 * One read of `identity.directory` as nobody, for the list: at most `size` listed accounts after the account `after`
 * (null for the first page), newest first, under the same time limit as a page's read. An exception propagates.
 */
export async function readDirectory(after: string | null, size: number): Promise<DirectoryAnswer> {
  const pool = database();
  if (!pool) throw new Error('The database is not set up here');
  const result = await transaction(
    pool,
    (client) =>
      client.query<{ answer: DirectoryAnswer }>('select identity.directory($1, $2) as answer', [
        after,
        size,
      ]),
    { account: null, statementTimeoutMs: PAGE_READ_TIMEOUT_MS },
  );
  const row = result.rows[0];
  if (!row) throw new Error('The database answered nothing for the list of pages');
  return row.answer;
}
