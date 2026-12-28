import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { type BrowserContextOptions, expect, type Page, test } from '@playwright/test';
import { PENDING_COOKIE, pendingCookieValue } from '../lib/email-code.ts';
import { layoutProblems } from './layout.ts';
import { elementChecks, isElementPage } from './pages/elements.ts';
import { identityChecks, isIdentityPage } from './pages/identity.ts';
import { consoleSocialAdminChecks } from './pages/social/console.ts';
import { brainAdminChecks } from './pages/studio-f.ts';
import { pagesIn } from './pages.ts';
import { asBrowserCookie } from './support/bypass.ts';
import {
  drawnFirstScreen,
  hitPointProblems,
  lastSlotSkipped,
  showAll,
} from './support/draws-later.ts';
import { behavioursReady } from './support/elements.ts';
import { adminState, signedInState, signedOutState } from './support/states.ts';
import { consoleProblem } from './support/watch.ts';
import { views } from './viewports.ts';

/**
 * The screen check (CLAUDE.md, "Screens fit every device"): every page in pages.ts, at every
 * size in viewports.ts, in Chromium and WebKit, must fit with nothing cut off, overlapping or
 * scrolling sideways. Outside production, the sign-in test page is also checked signed in, and
 * the console as its admin test account sees it, and every element of the library is checked alone on
 * its own sandbox page (pages/elements.ts), once its script, if it has one, has finished (the page waits for
 * `data-ik-ready` and fails on `data-ik-ready="failed"`). The identity pages (pages/identity.ts, docs/design/pages.md, T18) are held to
 * their frame's rules as well: one visible heading, a title with "Hrizzup", no console error, and a heading that grows with the
 * reader's text size, and, as served, every slot on the first screen is drawn, the 250-element page draws later and a slot's room takes
 * no click (docs/design/pages-speed.md, T25); then every page's slots are all drawn (support/draws-later.ts) before the layout
 * checks and the pictures.
 * Screenshots for the founder are saved at 360, 768, 1440 and 1920 pixels, except of a page that says it is too tall for one
 * (`screenshot: false`: the 250-element page, taller than WebKit allows).
 */

type Check = {
  name: string;
  path: string;
  signedIn?: boolean;
  /** The sign-in test page's code step: a code has just been emailed to an address. */
  codeStep?: boolean;
  /** What a signed-in page must show: a test ID that is only there for a signed-in visitor. */
  signedInShows?: string;
  /** Signed in as the console's admin test account; the heading the page must show. */
  admin?: string;
  status?: number;
  /** `false` for a page whose full-page picture can't be taken (`Page.screenshot`): it is checked for its fit all the same. */
  screenshot?: false;
};

function pagesToCheck(): Check[] {
  const checks: Check[] = pagesIn(process.env.SCREEN_CHECK_ENVIRONMENT).map((page) => ({
    name: page.name,
    path: page.path,
    ...(page.status ? { status: page.status } : {}),
    ...(page.screenshot === false ? { screenshot: false as const } : {}),
  }));
  if (checks.some((check) => check.name === 'sign-in-test')) {
    checks.push({ name: 'sign-in-test-signed-in', path: '/sign-in-test', signedIn: true });
    checks.push({ name: 'sign-in-test-code-step', path: '/sign-in-test', codeStep: true });
  }
  // The sandbox's keys page, as a signed-in account sees it: its key form (the signed-out page is in
  // pages.ts, and offers a sign-in link instead).
  if (checks.some((check) => check.name === 'sandbox-keys')) {
    checks.push({
      name: 'sandbox-keys-signed-in',
      path: '/sandbox/keys',
      signedIn: true,
      signedInShows: 'key-form',
    });
  }
  // The console, as an admin sees it (everyone else gets the 404 page, checked above).
  if (process.env.SCREEN_CHECK_ENVIRONMENT !== 'production') {
    checks.push(
      { name: 'console-admin', path: '/console', admin: 'Console' },
      // The console's pages for the agent beta, as the admin sees them (pages/social/console.ts).
      ...consoleSocialAdminChecks,
      // The brain's console page, as the admin sees it (pages/studio-f.ts).
      ...brainAdminChecks,
      // The library's elements, each alone on its own page (pages/elements.ts), except the one pages.ts lists.
      ...elementChecks(),
      // The business page's root view, which the Speed check doesn't measure (pages/identity.ts); the others are in pages.ts.
      ...identityChecks,
    );
  }
  return checks;
}

/** The cookie the website sets once a code is emailed (lib/email-code.ts), for the code step. */
function codeStepCookie(baseURL: string) {
  const value = pendingCookieValue({
    email: 'delivered+a-long-address-for-the-screen-check@resend.dev',
    next: '/sign-in-test',
  });
  return asBrowserCookie(baseURL, PENDING_COOKIE, encodeURIComponent(value));
}

const LARGE_TEXT = `
  document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = 'html { font-size: 200% !important; }';
    document.head.appendChild(style);
  });
`;

const screenshotsDir = process.env.SCREENSHOTS_DIR ?? 'screenshots';

/**
 * What an identity page's frame must show at every size (docs/design/pages.md, section 4 and T18), as lines for a failure: exactly one
 * visible `h1`, a title with "Hrizzup", and text that follows the reader's text size. `all: initial` would put the frame's text back
 * to 16 px at 200% (section 2, fact 15), so `.hz-page`'s computed font size must equal the root's, and the heading's, which the
 * browser's own style makes twice its parent's, twice that.
 */
async function identityProblems(page: Page): Promise<string[]> {
  const found: string[] = [];
  const headings = page.locator('h1');
  if ((await headings.count()) !== 1) found.push(`${await headings.count()} h1 headings, not 1`);
  else if (!(await headings.isVisible())) found.push('the h1 is not visible');
  if (!/Hrizzup/.test(await page.title())) found.push('the title has no "Hrizzup"');
  const sizes = await page.evaluate(() => {
    const size = (element: Element | null) =>
      element ? Number.parseFloat(getComputedStyle(element).fontSize) : Number.NaN;
    return {
      root: size(document.documentElement),
      frame: size(document.querySelector('.hz-page')),
      heading: size(document.querySelector('.hz-page h1')),
    };
  });
  if (sizes.frame !== sizes.root) {
    found.push(`the page's text is ${sizes.frame}px where the root's is ${sizes.root}px`);
  }
  if (sizes.heading !== 2 * sizes.root) {
    found.push(`the heading is ${sizes.heading}px, not twice the root's ${sizes.root}px`);
  }
  return found;
}

/**
 * Every size is checked in shares, each a test of its own with every so-manieth page of the list: the list grows with every new screen,
 * and one test has 120 seconds, which Safari's engine needed for all of them (28 December 2026). A page is in exactly one share.
 */
const SHARES = [1, 2] as const;

for (const [view, share] of views.flatMap((view) =>
  SHARES.map((share) => [view, share] as const),
)) {
  test(`fits at ${view.name}, share ${share} of ${SHARES.length}`, async ({
    browser,
    browserName,
  }, testInfo) => {
    const base = testInfo.project.use;
    const options: BrowserContextOptions = {
      ...(base.baseURL ? { baseURL: base.baseURL } : {}),
      viewport: { width: view.width, height: view.height },
      deviceScaleFactor: view.touch ? 2 : 1,
      hasTouch: view.touch,
      isMobile: view.touch && view.width < 1024 && browserName !== 'firefox',
    };
    const signedIn = signedInState(browserName);
    const failures: string[] = [];

    const environment = process.env.SCREEN_CHECK_ENVIRONMENT;
    if (environment !== 'production' && !existsSync(signedIn)) {
      throw new Error(
        `Signed-in pages can't be checked on ${environment}: staging's Supabase keys are missing`,
      );
    }

    const mine = pagesToCheck().filter((_, at) => at % SHARES.length === share - 1);
    for (const check of mine) {
      const context = await browser.newContext({
        ...options,
        storageState: check.admin
          ? adminState(browserName)
          : check.signedIn
            ? signedIn
            : signedOutState(browserName),
      });
      if (view.largeText) await context.addInitScript(LARGE_TEXT);
      if (check.codeStep) await context.addCookies([codeStepCookie(base.baseURL ?? '')]);
      const page = await context.newPage();
      // An element's page and an identity page also fail on a console error at any size (the milestones' done-tests), as the journeys' do.
      if (isElementPage(check.name) || isIdentityPage(check.name)) {
        page.on('console', (message) => {
          const problem = consoleProblem(message);
          if (problem) failures.push(`${check.name}: ${problem}`);
        });
      }
      const response = await page.goto(check.path, { waitUntil: 'load' });
      expect(response?.status(), `${check.path} status`).toBe(check.status ?? 200);
      await page.evaluate(() => document.fonts.ready);
      // An element with a script is checked once it has run: its text and shape are filled in then. Any page.
      for (const host of await behavioursReady(page)) {
        failures.push(`${check.name}: the script of ${host} failed`);
      }
      // A screen that is still opening holds itself back (busy and inert). It is read once it stands there: before that, what it will
      // show isn't checked. A busy button or a waiting shape is part of a screen, not a screen still opening.
      await expect(
        page.locator('[inert][aria-busy="true"]'),
        `${check.name} has opened`,
      ).toHaveCount(0, { timeout: 20_000 });
      if (check.signedIn) {
        await expect(
          page.getByTestId(check.signedInShows ?? 'signed-in-email'),
          'signed in as the test account',
        ).toBeVisible();
      }
      if (check.codeStep) {
        await expect(page.getByTestId('code-sent-to'), 'on the code step').toBeVisible();
      }
      if (check.admin) {
        await expect(
          page.getByRole('heading', { level: 1, name: check.admin }),
          'the console, as an admin sees it',
        ).toBeVisible();
      }
      // An identity page is first held to what it draws as served (docs/design/pages-speed.md, section 6.2, T25): every slot on the
      // first screen drawn, the 250-element page drawing later, and the slots' rooms letting a click through.
      if (isIdentityPage(check.name)) {
        for (const problem of await drawnFirstScreen(page))
          failures.push(`${check.name}: ${problem}`);
        if (check.name === 'identity-elements-250' && !(await lastSlotSkipped(page))) {
          failures.push(
            `${check.name}: drawing later is off (its last slot is drawn at first paint)`,
          );
        }
        for (const problem of await hitPointProblems(page))
          failures.push(`${check.name}: ${problem}`);
      }
      // Then every slot is drawn, as a reader draws them by scrolling, so the checks below and the picture see the whole page. The
      // checks' sheet is never added before this point, so the lines above see the page as served.
      await showAll(page);
      if (isIdentityPage(check.name)) {
        for (const problem of await identityProblems(page))
          failures.push(`${check.name}: ${problem}`);
      }
      for (const problem of await layoutProblems(page)) failures.push(`${check.name}: ${problem}`);
      if (view.screenshot && !view.largeText && check.screenshot !== false) {
        await mkdir(screenshotsDir, { recursive: true });
        await page.screenshot({
          path: join(screenshotsDir, `${browserName}-${view.width}-${check.name}.png`),
          fullPage: true,
        });
      }
      await context.close();
    }

    expect(failures, `layout problems at ${view.name} in ${browserName}`).toEqual([]);
  });
}
