import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { type BrowserContextOptions, expect, test } from '@playwright/test';
import { PENDING_COOKIE, pendingCookieValue } from '../lib/email-code.ts';
import { layoutProblems } from './layout.ts';
import { elementChecks, isElementPage } from './pages/elements.ts';
import { consoleSocialAdminChecks } from './pages/social/console.ts';
import { pagesIn } from './pages.ts';
import { asBrowserCookie } from './support/bypass.ts';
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
 * `data-ik-ready` and fails on `data-ik-ready="failed"`).
 * Screenshots for the founder are saved at 360, 768, 1440 and 1920 pixels.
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
};

function pagesToCheck(): Check[] {
  const checks: Check[] = pagesIn(process.env.SCREEN_CHECK_ENVIRONMENT).map((page) => ({
    name: page.name,
    path: page.path,
    ...(page.status ? { status: page.status } : {}),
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
      // The library's elements, each alone on its own page (pages/elements.ts), except the one pages.ts lists.
      ...elementChecks(),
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

for (const view of views) {
  test(`fits at ${view.name}`, async ({ browser, browserName }, testInfo) => {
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

    for (const check of pagesToCheck()) {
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
      // An element's page also fails on a console error at any size (the milestone's done-test), as the journeys' do.
      if (isElementPage(check.name)) {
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
      for (const problem of await layoutProblems(page)) failures.push(`${check.name}: ${problem}`);
      if (view.screenshot && !view.largeText) {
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
