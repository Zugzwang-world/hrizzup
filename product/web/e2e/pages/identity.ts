import type { Page } from '../pages.ts';

/**
 * The identity pages for the checks (docs/design/pages.md, sections 8 and 10, T18): the sample pages that P1.4a's seed puts on
 * staging (`scripts/pages/`), which every preview reads (previews use staging's database). Four are in `pages.ts`, so the Speed check
 * measures them against the standard budget (nothing moves it) and the Screen check and the journeys open them; a fifth is the
 * Screen check's alone (`identityChecks`).
 *
 * - `/pim`: a person's page with all eight elements, the heaviest of the founder's two.
 * - `/roundabout_radio/repairs`: a view of a business page, so the second route.
 * - `/nobody`: a name that is reserved, so the 404 a mistyped name gets (answered by the identity route, the error shell that the
 *   phone builds into "Page not found"; `/this-page-does-not-exist`, the site's prebuilt one, is `not-found` in `pages.ts`).
 * - `/elements_250`: the largest page the database allows, 250 elements. Its fit is checked at every size in both engines, but no
 *   picture is taken of it: a full-page screenshot of it is taller than WebKit's 32,767-pixel limit (Playwright refuses it), so
 *   `screenshot: false` is allowed on this page only (`identity.test.ts`).
 *
 * None of them exists on production until launch (they answer 404 there). Imports only the `Page` type from `../pages.ts`, never a
 * value, as every file here.
 */

export const identityPages: readonly Page[] = [
  {
    route: '/[username]',
    name: 'identity-pim',
    path: '/pim',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/[username]/[link]',
    name: 'identity-repairs',
    path: '/roundabout_radio/repairs',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/[username]',
    name: 'identity-nobody',
    path: '/nobody',
    status: 404,
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: '/[username]',
    name: 'identity-elements-250',
    path: '/elements_250',
    budget: 'standard',
    screenshot: false,
    absentOn: ['production'],
  },
];

/** What the Screen check opens besides `pages.ts`'s list: the business page's root view, which the Speed check doesn't measure. */
export type IdentityCheck = { readonly name: string; readonly path: string };

export const identityChecks: readonly IdentityCheck[] = [
  { name: 'identity-roundabout-radio', path: '/roundabout_radio' },
];

/** The sample pages that must answer 200 as a page: every identity entry but the 404. */
const PAGES_THAT_DRAW = new Set([
  ...identityPages.filter((page) => (page.status ?? 200) === 200).map((page) => page.name),
  ...identityChecks.map((check) => check.name),
]);

/**
 * True for the pages the Screen check holds to the page frame's rules (one visible heading, a title with "Hrizzup", no console
 * error at any size, the heading growing with the text size): the identity pages that draw a page. `/nobody` is the site's "not found"
 * page and is checked as every other.
 */
export const isIdentityPage = (name: string): boolean => PAGES_THAT_DRAW.has(name);
