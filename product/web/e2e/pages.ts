import type { Environment } from '@hrizzup/core';
import { elementPages } from './pages/elements.ts';
import { frontPages } from './pages/front.ts';
import { identityPages } from './pages/identity.ts';
import { remixPages } from './pages/remix.ts';
import { consoleSocialPages } from './pages/social/console.ts';
import { socialPages } from './pages/social/index.ts';
import { studioAPages } from './pages/studio-a.ts';
import { studioBPages } from './pages/studio-b.ts';
import { studioCPages } from './pages/studio-c.ts';
import { studioDPages } from './pages/studio-d.ts';
import { studioEPages } from './pages/studio-e.ts';
import { studioFPages } from './pages/studio-f.ts';

/**
 * Every page of the website, the address each check opens, and its speed budget. The screen
 * check, the journeys and the speed check all read this one list, and a unit test
 * (`pages.test.ts`, in Quick checks) fails when a page in `app/` has no entry here or an entry
 * names a page that no longer exists. So a new page can't skip its checks or its budget.
 */

/**
 * A page's speed budget (blueprint section 14, "Performance budgets"): Google's "good"
 * thresholds, measured as a mid-range Android phone on slow 4G (Lighthouse's mobile preset),
 * as the median of 5 runs. Changing a budget is a decision recorded in docs/setup.md.
 */
export type Budget = {
  /** Largest content on screen within this many milliseconds (Lighthouse's LCP). */
  loadMs: number;
  /**
   * How long the page keeps the phone too busy to answer a tap (Lighthouse's Total Blocking
   * Time, its lab stand-in for "every tap answered within 200 milliseconds").
   */
  blockingMs: number;
  /** Layout shift score (CLS): how much the page jumps while it loads. */
  layoutShift: number;
  /** Compressed code (JavaScript) on first load, from every site, embeds included. In KB of 1,024 bytes. */
  codeKB: number;
  /** Everything downloaded on first load, compressed, from every site. In KB of 1,024 bytes. */
  totalKB: number;
};

export const budgets = {
  /** The blueprint's starting numbers, for every page until a page needs its own. */
  standard: { loadMs: 2500, blockingMs: 200, layoutShift: 0.1, codeKB: 200, totalKB: 500 },
} as const satisfies Record<string, Budget>;

export type Page = {
  /** The page as `app/` names it: its address with dynamic parts in brackets, or `not-found`. */
  route: string;
  /** A short name for reports, screenshots and test titles. */
  name: string;
  /** The address the checks open (for a dynamic route, one real example). */
  path: string;
  /** The answer the page must give; 200 unless stated. */
  status?: number;
  budget: keyof typeof budgets;
  /** Environments where the page doesn't exist and answers 404 instead. */
  absentOn?: readonly Environment[];
  /**
   * `false` where the Screen check opens the page but takes no full-page picture for the founder: only a page too tall for
   * WebKit's limit (32,767 pixels, which Playwright refuses) may say so, and `pages.test.ts` allows it on that page alone.
   */
  screenshot?: false;
};

const sitePages: readonly Page[] = [
  { route: '/', name: 'home', path: '/', budget: 'standard' },
  { route: '/privacy', name: 'privacy', path: '/privacy', budget: 'standard' },
  { route: '/terms', name: 'terms', path: '/terms', budget: 'standard' },
  {
    route: '/sign-in-test',
    name: 'sign-in-test',
    path: '/sign-in-test',
    budget: 'standard',
    absentOn: ['production'],
  },
  // The bot check the app shows in a small web view (PLAN.md step 1.6b): a sign-in route, so it
  // exists everywhere but production until launch, like the sign-in test page.
  {
    route: '/auth/app/bot-check',
    name: 'app-bot-check',
    path: '/auth/app/bot-check',
    budget: 'standard',
    absentOn: ['production'],
  },
  {
    route: 'not-found',
    name: 'not-found',
    path: '/this-page-does-not-exist',
    status: 404,
    budget: 'standard',
  },
  // The console, the admin shell for the agent beta's invites and agents: admins only, so "not found"
  // to every visitor, as everywhere on production until launch. The screen check also opens it as the
  // console's admin test account (screens.spec.ts), and its journeys run it end to end
  // (journeys/social-console-pages.spec.ts).
  { route: '/console', name: 'console', path: '/console', status: 404, budget: 'standard' },
  // The console's two pages for the beta, in pages/social/console.ts, joined in here.
  ...consoleSocialPages,
  // The public API's docs (PLAN.md step 3.5a): they describe staging, the demo, so production has
  // none until its API opens at launch.
  {
    route: '/docs',
    name: 'api-docs',
    path: '/docs',
    budget: 'standard',
    absentOn: ['production'],
  },
  // Each guide's own page; the ground rules, the longest, is the one the checks open.
  {
    route: '/docs/[guide]',
    name: 'api-docs-guide',
    path: '/docs/rules',
    budget: 'standard',
    absentOn: ['production'],
  },
  // Each call's own page; an agent's registration is the one the checks open.
  {
    route: '/docs/calls/[id]',
    name: 'api-docs-call',
    path: '/docs/calls/social.agents.register',
    budget: 'standard',
    absentOn: ['production'],
  },
  // API keys for bots (PLAN.md step 3.5a), in the sandbox, read-only since the reset of 19 December 2026; the
  // screen check opens it signed in too.
  {
    route: '/sandbox/keys',
    name: 'sandbox-keys',
    path: '/sandbox/keys',
    budget: 'standard',
    absentOn: ['production'],
  },
];

/**
 * Every page: the site's own, then the social sandbox's, joined from each area's own file under
 * `pages/social/` (docs/social/build.md, section 8.3), then the library's elements' two, from
 * `pages/elements.ts` (docs/design/elements.md, section 14), then the identity pages', from `pages/identity.ts`
 * (docs/design/pages.md, section 10, T18), then the builder's, one file for each part of it, and the front's, from `pages/front.ts`.
 */
export const pages: readonly Page[] = [
  ...sitePages,
  ...socialPages,
  ...elementPages,
  ...identityPages,
  ...studioAPages,
  ...studioBPages,
  ...studioCPages,
  ...studioDPages,
  ...studioEPages,
  ...studioFPages,
  ...remixPages,
  ...frontPages,
];

/** The pages that exist in an environment (staging, previews and this Mac have them all). */
export function pagesIn(environment: string | undefined): Page[] {
  return pages.filter((page) => !page.absentOn?.some((absent) => absent === environment));
}
