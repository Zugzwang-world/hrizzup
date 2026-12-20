import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isUsernameShape } from '@hrizzup/core';
import { expect, test } from '@playwright/test';
import { APP_FILES, describeRead, randomCapitals } from '../support/identity.ts';
import { quiet } from '../support/quiet-request.ts';
import { signedOutState } from '../support/states.ts';
import { phone } from './phone.ts';

/**
 * Journey: the identity pages' routes (docs/design/pages.md, section 10, T21; P1.4b), in Chromium and WebKit.
 *
 * 1. **Capitals go to the lower-case address with one `location`.** A random capitalisation of `roundabout_radio`, new each try and
 *    with at least one capital, is read without following the redirect: every read is a 308 to `/roundabout_radio`. Off Vercel
 *    (`next start`) it is read twice. On Vercel it is read until the edge says `HIT`, at most 10 reads, 500 ms apart (as T19 reads
 *    until a copy is the edge's: Vercel stores the 308 for a later request, which can come a moment after the answer): the first
 *    read, and every read before the `HIT`, says `MISS`; some read says `HIT`; and every read has exactly one `location` value.
 *    `next start` repeats the header on a MISS (design, section 2, fact 3), so the count and the cache headers are asked only
 *    where Vercel serves the page. A failure lists each read's cache word, `x-vercel-id` and `age`. In each engine, a browser opening
 *    another such capitalisation lands on `/roundabout_radio` with 200.
 * 2. **The site's own files still answer.** Every top-level entry of `app/` whose name can't be a username (found when the test runs:
 *    today `llms.txt`, `llms-full.txt`, `skill.md` and `sign-in-test`, and `/robots.txt` and `/icon.svg`, which the files `robots.ts` and
 *    `icon.svg` make) answers 200 with a body that isn't the "Page not found" page's. The rewrite that sends every address that
 *    can't be a username to that page (lib/routing/rewrites.ts) must leave them alone, and Vercel's routing must agree with `next
 *    start`'s. A top-level file the walk can't map to an address fails until it is added to `APP_FILES`.
 * 3. **An address that can't be a page gets the site's own prebuilt "Page not found"**, the same for each: 404, the page in the
 *    answer (never the error shell the phone builds), and no cache tag (no function ran, nothing was cached).
 *
 * Reads go through a signed-out request context (the bypass cookie of a protected preview, nothing else), quietly (support/quiet-request.ts).
 * It writes nothing and signs nobody in. The identity pages don't exist on production until launch, so it is skipped there.
 */
test.use(phone);

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;
/** Vercel serves every environment but this Mac's own (`next start`, `development`). */
const onVercel = () => environment() !== 'development';

const APP = fileURLToPath(new URL('../../app', import.meta.url));
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** One read of a capitalised address: its status, its `location` values, and what the edge said about its copy. */
type CapitalsRead = {
  n: number;
  status: number;
  values: string[];
  cache: string | undefined;
  id: string | undefined;
  age: string | undefined;
};
/** The page both the capitals and the browser go to: a sample page that is always there (P1.4a's seed). */
const PAGE = 'roundabout_radio';

test.beforeEach(() => {
  test.skip(
    environment() === 'production',
    "The identity pages don't exist on production until launch",
  );
});

test('capitals in an address go to the lower-case one, with one location, and the edge keeps it', async ({
  playwright,
  baseURL,
  browserName,
  page,
}) => {
  const base = baseURL ?? 'http://localhost:3000';
  const anyone = await playwright.request.newContext({
    baseURL: base,
    storageState: signedOutState(browserName),
  });
  try {
    // A capitalisation of its own each try, so the first read is a MISS and a retry meets no copy of an earlier try's.
    const asked = `/${randomCapitals(PAGE)}`;
    expect(asked).not.toBe(`/${PAGE}`);
    const reads: CapitalsRead[] = [];
    // Off Vercel, twice. On Vercel, until the edge says `HIT`, at most 10 times, 500 ms apart.
    const most = onVercel() ? 10 : 2;
    for (let n = 1; n <= most; n++) {
      if (n > 1) await sleep(500);
      const answer = await quiet(anyone).get(asked, { maxRedirects: 0 });
      const headers = answer.headers();
      reads.push({
        n,
        status: answer.status(),
        values: answer
          .headersArray()
          .filter((header) => header.name.toLowerCase() === 'location')
          .map((header) => header.value),
        cache: headers['x-vercel-cache'],
        id: headers['x-vercel-id'],
        age: headers.age,
      });
      if (onVercel() && headers['x-vercel-cache'] === 'HIT') break;
    }
    const listed = reads
      .map(
        (found) =>
          `${found.n}: ${describeRead(found)} (status ${found.status}, ${found.values.length} location)`,
      )
      .join('\n');
    for (const found of reads) {
      expect(found.status, `${asked}, read ${found.n}\n${listed}`).toBe(308);
      expect(
        found.values.length,
        `${asked}, read ${found.n}: its location values\n${listed}`,
      ).toBeGreaterThan(0);
      for (const value of found.values) {
        expect(new URL(value, base).pathname, `${asked}, read ${found.n}: location`).toBe(
          `/${PAGE}`,
        );
      }
    }
    if (onVercel()) {
      // Exactly one `location`, from the edge's copy as from the render that made it.
      for (const found of reads) {
        expect(
          found.values,
          `${asked}, read ${found.n}: exactly one location value\n${listed}`,
        ).toHaveLength(1);
      }
      // The first read is a MISS (a capitalisation of its own, never read before), and so is every read until the edge has the copy.
      expect(reads[0]?.cache, `${asked}, read 1 (the first)\n${listed}`).toBe('MISS');
      const hit = reads.findIndex((found) => found.cache === 'HIT');
      const before = hit === -1 ? reads : reads.slice(0, hit);
      for (const found of before) {
        expect(found.cache, `${asked}, read ${found.n} (before the first HIT)\n${listed}`).toBe(
          'MISS',
        );
      }
      expect(
        hit,
        `${asked}: no read of ${reads.length} said HIT, so the edge didn't keep the 308\n${listed}`,
      ).toBeGreaterThan(-1);
    }
  } finally {
    await anyone.dispose();
  }

  // A browser opening another capitalisation lands on the page, in this engine.
  const opened = `/${randomCapitals(PAGE)}`;
  const landed = await page.goto(opened);
  expect(landed?.status(), `${opened} in a browser`).toBe(200);
  expect(new URL(page.url()).pathname, `${opened} in a browser`).toBe(`/${PAGE}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

/** The addresses the site's own top-level entries make that can't be a username's (so the rewrite could take them). */
function ownAddresses(): { address: string; from: string }[] {
  const found: { address: string; from: string }[] = [];
  const unmapped: string[] = [];
  for (const entry of readdirSync(APP, { withFileTypes: true })) {
    const name = entry.name;
    if (entry.isDirectory()) {
      // A group, a slot, a private folder and a dynamic one make no address of their own.
      if (/^\(.*\)$/.test(name) || /^[_@]/.test(name) || /^\[.*\]$/.test(name)) continue;
      if (!isUsernameShape(name)) found.push({ address: `/${name}`, from: `${name}/` });
    } else if (Object.hasOwn(APP_FILES, name)) {
      const address = APP_FILES[name];
      if (address) found.push({ address, from: name });
    } else {
      unmapped.push(name);
    }
  }
  expect(
    unmapped,
    "a top-level file of app/ the journey can't map to an address: add it to APP_FILES (e2e/support/identity.ts)",
  ).toEqual([]);
  return found;
}

test("the site's own files and pages whose names can't be a username's still answer", async ({
  playwright,
  baseURL,
  browserName,
}) => {
  const anyone = await playwright.request.newContext({
    ...(baseURL ? { baseURL } : {}),
    storageState: signedOutState(browserName),
  });
  try {
    const own = ownAddresses();
    // At least the six there are today, so a walk that found nothing fails.
    expect(own.map((entry) => entry.address)).toEqual(
      expect.arrayContaining([
        '/llms.txt',
        '/llms-full.txt',
        '/skill.md',
        '/sign-in-test',
        '/robots.txt',
        '/icon.svg',
      ]),
    );
    const missing = await quiet(anyone).get('/this-page-does-not-exist', { maxRedirects: 0 });
    expect(missing.status()).toBe(404);
    const missingText = await missing.text();
    expect(missingText).toContain('Page not found');
    for (const { address, from } of own) {
      const answer = await quiet(anyone).get(address, { maxRedirects: 0 });
      expect(answer.status(), `${address} (from app/${from})`).toBe(200);
      const text = await answer.text();
      expect(text.length, `${address}'s body`).toBeGreaterThan(0);
      expect(text, `${address} must not be the "Page not found" page`).not.toBe(missingText);
      expect(text, `${address} must not draw the "Page not found" heading`).not.toMatch(
        /<h1[^>]*>Page not found<\/h1>/,
      );
    }
  } finally {
    await anyone.dispose();
  }
});

test('an address that can never be a page gets the site\'s own "Page not found", built on the server and kept nowhere', async ({
  playwright,
  baseURL,
  browserName,
}) => {
  const anyone = await playwright.request.newContext({
    ...(baseURL ? { baseURL } : {}),
    storageState: signedOutState(browserName),
  });
  try {
    const addresses = [
      '/this-page-does-not-exist',
      '/wp-login.php',
      '/.env',
      '/ab',
      '/a__b',
      '/.git/config',
      '/Pim.json',
      // A text route's address with a first part that can't be a username: no function runs for it either (the third identity rewrite).
      '/a.b/text/x',
    ];
    const answers = [];
    for (const address of addresses) {
      const answer = await quiet(anyone).get(address, { maxRedirects: 0 });
      const text = await answer.text();
      expect(answer.status(), address).toBe(404);
      // The page itself is in the answer: not Next.js's empty error shell, which the phone builds with JavaScript.
      expect(text, address).toContain('Page not found');
      expect(text, address).not.toContain('__next_error__');
      // No function ran for it, so nothing was tagged and nothing is kept.
      expect(answer.headers()['x-next-cache-tags'], `${address}: cache tags`).toBeUndefined();
      answers.push({ address, text });
    }
    for (const { address, text } of answers) {
      expect(text, `${address} is the same page as the first`).toBe(answers[0]?.text);
    }
  } finally {
    await anyone.dispose();
  }
});
