import type { ConsoleMessage, Page, Request } from '@playwright/test';

/**
 * What the journeys watch for while a page is open: script errors, console errors and failed requests of
 * ours (`watch`), and when the page has stopped loading (`watchLoading`). Moved here from
 * `journeys/pages.spec.ts` so the pages journey and the elements journey use the same two.
 */

/**
 * Vercel's preview toolbar: Vercel's build of every preview adds its script to each page, loaded
 * from Vercel's own servers; production's builds never have it. A failure to load it isn't the
 * page's: Vercel's servers dropping the connection had failed WebKit's journeys here twice on 10
 * November 2026 (each passing on its retry). Only its own address is left out; every error of
 * the site's still counts.
 */
const PREVIEW_TOOLBAR_HOST = 'vercel.live';

/** The host of an address, or nothing when there isn't one (a message from the page itself). */
const hostOf = (url: string) => {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
};

/**
 * What a console message counts as a problem: an error, other than the one address `expected` allows to answer
 * with an error (the 404 page's own document) and the preview toolbar's own. `undefined` for any other message.
 * `watch` and the Screen check's element pages use this one rule.
 */
export function consoleProblem(message: ConsoleMessage, expected?: string): string | undefined {
  if (message.type() !== 'error' || message.location().url === expected) return undefined;
  if (hostOf(message.location().url) === PREVIEW_TOOLBAR_HOST) return undefined;
  return `console error: ${message.text()}`;
}

/**
 * Collects what goes wrong while a page is open: script errors, console errors, and requests to
 * our own site that fail or answer with an error. `expected` is the one address allowed to
 * answer with an error: the 404 page's own document.
 */
export function watch(page: Page, site: string, expected?: string) {
  const problems: string[] = [];
  const ours = (url: string) => new URL(url).origin === site;
  page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
  page.on('console', (message) => {
    const problem = consoleProblem(message, expected);
    if (problem) problems.push(problem);
  });
  page.on('requestfailed', (request) => {
    // A request the page itself called off (Next.js drops link prefetches it no longer needs).
    const calledOff = /ERR_ABORTED|cancelled/i.test(request.failure()?.errorText ?? '');
    if (ours(request.url()) && !calledOff) {
      problems.push(`request failed: ${new URL(request.url()).pathname}`);
    }
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && ours(response.url()) && response.url() !== expected) {
      problems.push(`${new URL(response.url()).pathname} answered ${response.status()}`);
    }
  });
  return problems;
}

/**
 * Waits, as Playwright's "network idle" does, until nothing has been loading for half a second,
 * counting every request that goes over the network, ours and other sites'. Only addresses that
 * are already in the page's memory (`blob:`, `data:`) don't count: they aren't traffic, and
 * Playwright never sees some of them finish (Cloudflare's bot check starts its worker from one,
 * so "network idle" never came on the app's bot check page, which had settled). Watch from before
 * the page is opened, so nothing it loads is missed.
 */
export function watchLoading(page: Page) {
  const loading = new Set<Request>();
  const inMemory = (request: Request) => /^(blob|data):/.test(request.url());
  page.on('request', (request) => {
    if (!inMemory(request)) loading.add(request);
  });
  page.on('requestfinished', (request) => loading.delete(request));
  page.on('requestfailed', (request) => loading.delete(request));
  return async function settled(timeout = 60_000) {
    const start = Date.now();
    let quietSince = Date.now();
    while (Date.now() - quietSince < 500) {
      if (Date.now() - start > timeout) {
        const still = [...loading].map((request) => request.url());
        throw new Error(`Still loading after ${timeout / 1000} s: ${still.join(', ')}`);
      }
      if (loading.size > 0) quietSince = Date.now();
      await page.waitForTimeout(100);
    }
  };
}
