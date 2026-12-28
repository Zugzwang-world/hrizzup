// The one definition of the reserved words, by a relative path: `next.config.ts` loads this file as plain TypeScript, where a bare
// workspace import is unproven. That file imports nothing. `rewrites.test.ts` holds the words used here equal to `@hrizzup/core`'s.
import { reservedNames } from '../../../packages/core/src/reserved-names.ts';
import type { currentEnvironment } from '../env.ts';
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

/**
 * The three rewrites that send an address that can't be a username to `NO_SUCH_PAGE`: one part, one part followed by a second, and
 * one part followed by `text` and a third, the only three-part address a route answers (`app/[username]/text/[link]`, a function
 * for any first part, so `/a.b/text/x` would store an untagged ISR 404; docs/design/pages.md, section 3.3). The two-part
 * `/<not-a-username>/text` is the second rewrite's already. A username's `/pim/text/repairs` is none of them: its first part is a username.
 *
 * No source names a parameter (`/(${NOT_A_USERNAME})`, not `/:name(${NOT_A_USERNAME})`). Vercel's build appends every named source
 * parameter that the destination doesn't use to the destination's query, and sends it back as `x-nextjs-rewritten-query`; an unnamed
 * one adds nothing. An unknown address would then carry a header that the console's answer to a stranger can't (docs/design/pages-preview.md,
 * section A.1). Next.js and Vercel match the two forms the same way, which `rewrites.test.ts` proves.
 */
export const identityRewrites = () => [
  { source: `/(${NOT_A_USERNAME})`, destination: NO_SUCH_PAGE },
  { source: `/(${NOT_A_USERNAME})/([^/]+)`, destination: NO_SUCH_PAGE },
  { source: `/(${NOT_A_USERNAME})/text/([^/]+)`, destination: NO_SUCH_PAGE },
];

/** Every reserved word, as one alternation: `admin|api|…`. Each is `[a-z0-9_]`, so none needs escaping. */
export const RESERVED = reservedNames.join('|');

/** A username in any letter case: its shape (3 to 30 letters, digits and underscores, a letter in it, no `__`, ends not `_`). */
export const USERNAME_ANY_CASE =
  '(?=[A-Za-z0-9_]*[A-Za-z])(?![A-Za-z0-9_]*__)[A-Za-z0-9][A-Za-z0-9_]{1,28}[A-Za-z0-9]';

/** A view's link in any letter case: a letter first, letters, digits and single hyphens, no hyphen at either end, 1 to 30 characters. */
export const SLUG_ANY_CASE = '(?![A-Za-z0-9-]*--)[A-Za-z](?:[A-Za-z0-9-]{0,28}[A-Za-z0-9])?';

/**
 * The two rewrites that give a page its Markdown text at its own address plus `.md` (docs/design/identity-machine.md, section 3):
 * `/<username>.md` goes to `/<username>/text` and `/<username>/<link>.md` to `/<username>/text/<link>`, the route handlers under the
 * reserved word `text`. Both are in `afterFiles`, so the site's own files answer first (`/skill.md`, `/llms.txt`), and a name or
 * a first part that is a reserved word never matches (`/docs.md`, `/console/x.md`): no text rewrite can send a request into a
 * folder of the site. A capital in a name still reaches the route, which answers its own 308 to lower case.
 *
 * Every named parameter is used by the destination, since Vercel's build appends the ones a destination doesn't use to its query.
 */
export const textRewrites = () => [
  {
    source: `/:name((?!(?:${RESERVED})\\.)${USERNAME_ANY_CASE})\\.md`,
    destination: '/:name/text',
  },
  {
    source: `/:name((?!(?:${RESERVED})/)${USERNAME_ANY_CASE})/:link(${SLUG_ANY_CASE})\\.md`,
    destination: '/:name/text/:link',
  },
];

/**
 * What `next.config.ts` hands Next.js as `afterFiles`: the hand-over first, then the text rewrites, then the identity rewrites.
 *
 * The hand-over, `NO_SUCH_PAGE` to itself, has one job: the console's gate (`proxy.ts`) answers a stranger with a rewrite to
 * `NO_SUCH_PAGE`, and on Vercel a request that reaches a config rewrite gets the route header `x-nextjs-rewritten-path` that an unknown
 * address gets from the identity rewrites. Passing the proxy's target through one rewrite gives it the same header, with the same value,
 * from the same code, so the console's answer and an unknown address's are the same (docs/design/pages-preview.md, section A.2). It is
 * first, so each path meets exactly one rewrite: `NO_SUCH_PAGE` has three parts, which no identity rewrite matches.
 */
export const afterFilesRewrites = () => [
  { source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE },
  ...textRewrites(),
  ...identityRewrites(),
];

/**
 * What `next.config.ts` hands Next.js as `beforeFiles`: everywhere but on production, `/` is the front (`app/(front)/home`). On
 * production nothing stands before the site's own files, so `/` stays the holding page of `app/page.tsx` until launch, byte for
 * byte, and `/home` itself answers "not found" there.
 */
export const frontRewrites = (environment: ReturnType<typeof currentEnvironment>) =>
  environment === 'production' ? [] : [{ source: '/', destination: '/home' }];
