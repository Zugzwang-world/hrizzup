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
