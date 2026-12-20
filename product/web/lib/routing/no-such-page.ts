/**
 * The address the site hands every request it knows can never be a page (docs/design/pages.md, section 3.3): `/_/no-such/page`. Three
 * parts, so neither `app/[username]` nor `app/[username]/[link]` can match it, and no folder of `app/` does
 * (`no-such-page.test.ts` walks `app/` to prove it). Nothing is built there, so Next.js answers it with the site's own
 * "Page not found" page, rendered once when the site was built, with no function, no read and no cache entry.
 *
 * Two things hand a request to it, so both read it from here: the console's gate in `proxy.ts` (anyone who isn't an admin,
 * and everyone on production until launch), and the rewrites in `rewrites.ts` (every address that can't be a username).
 *
 * R2's first address, `/_no-such-page`, relied on App Router never routing a folder that starts with `_`. With
 * `app/[username]` any single part is routed, a leading `_` included, so the address has three parts instead.
 */
export const NO_SUCH_PAGE = '/_/no-such/page';
