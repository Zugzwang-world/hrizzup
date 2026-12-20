import { NO_SUCH_PAGE } from './no-such-page.ts';

/**
 * The addresses that can't be a page (docs/design/pages.md, section 3.3). `app/[username]` answers any one-part address and
 * `app/[username]/[link]` any two-part one; most such addresses are probes (`/wp-login.php`, `/.env`, `/.git/config`) or
 * a mistyped page of the site's own, and none can be a username. A page that calls `notFound()` answers Next.js's empty error shell
 * (which the phone builds into "Page not found" with JavaScript, and which R2 measured as slower), cached as a page. So an
 * address that can't be a username is sent to `NO_SUCH_PAGE` before any route sees it, and gets the site's own prebuilt page,
 * exactly as it does today: no function, no read and no cache entry.
 *
 * Rewrites in `afterFiles` run after the site's static routes and files and before its dynamic routes, so every page, route
 * and file of the site answers first (`/privacy`, `/llms.txt`, `/sign-in-test`, `/robots.txt`, `/icon.svg`).
 *
 * What `NOT_A_USERNAME` leaves alone, so the page's own route answers it:
 * - a username's shape in any letter case (3 to 30 letters, digits and underscores, with a letter in it, a letter or digit
 *   at each end and no two underscores in a row), so `/Pim` reaches its page and its 308 to `/pim`;
 * - `_next` and `_vercel`, the prefixes of Next.js's and Vercel's own files (their file names have capitals).
 *
 * Everything else goes to `NO_SUCH_PAGE`: a dot, a hyphen, a percent sign, two characters or 31, `__`. Next.js and Vercel match a
 * rewrite's source without regard to case and with an optional trailing slash (`rewrites.test.ts` proves both through Next.js's
 * own matching code), and the pattern holds either way.
 */
export const NOT_A_USERNAME =
  '(?!(?:_next|_vercel)(?:/|$))(?!(?=[A-Za-z0-9_]*[A-Za-z])(?![A-Za-z0-9_]*__)[A-Za-z0-9][A-Za-z0-9_]{1,28}[A-Za-z0-9](?:/|$))[^/]+';

/** The two rewrites `next.config.ts` hands Next.js: one part, and one part followed by a second. */
export const identityRewrites = () => [
  { source: `/:name(${NOT_A_USERNAME})`, destination: NO_SUCH_PAGE },
  { source: `/:name(${NOT_A_USERNAME})/:link`, destination: NO_SUCH_PAGE },
];
