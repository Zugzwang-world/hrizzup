import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isUsernameShape } from '@hrizzup/core';
import { expect, test } from '@playwright/test';
import { APP_FILES, randomCapitals } from '../support/identity.ts';
import { quiet } from '../support/quiet-request.ts';
import { signedOutState } from '../support/states.ts';
import { phone } from './phone.ts';

/**
 * Journey: the identity pages' routes (docs/design/pages.md, section 10, T21; P1.4b), in Chromium and WebKit.
 *
 * 1. **Capitals go to the lower-case address with one `location`.** A random capitalisation of `roundabout_radio`, new each try and
 *    with at least one capital, is read twice without following the redirect: 308 to `/roundabout_radio`, on the first read
 *    (`x-vercel-cache: MISS`) and on the second (`HIT`), each with exactly one `location` value. `next start` repeats the header on
 *    a MISS (design, section 2, fact 3), so the count and the cache headers are asked only where Vercel serves the page; if Vercel
 *    passes two through, the fallback is section 3.1, rule 9 (the proxy answers capitals). In each engine, a browser opening another
 *    such capitalisation lands on `/roundabout_radio` with 200.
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
    const reads = [];
    for (const label of ['first', 'second']) {
      const answer = await quiet(anyone).get(asked, { maxRedirects: 0 });
      const locations = answer
        .headersArray()
        .filter((header) => header.name.toLowerCase() === 'location');
      reads.push({
        label,
        status: answer.status(),
        values: locations.map((header) => header.value),
        cache: answer.headers()['x-vercel-cache'],
      });
    }
    for (const found of reads) {
      expect(found.status, `${asked}, ${found.label} read`).toBe(308);
      expect(
        found.values.length,
        `${asked}, ${found.label} read: its location values`,
      ).toBeGreaterThan(0);
      for (const value of found.values) {
        expect(new URL(value, base).pathname, `${asked}, ${found.label} read: location`).toBe(
          `/${PAGE}`,
        );
      }
    }
    if (onVercel()) {
      // Exactly one `location`, from the edge's copy as from the render that made it (a copy is made on the first read).
      for (const found of reads) {
        expect(
          found.values,
          `${asked}, ${found.label} read: exactly one location value`,
        ).toHaveLength(1);
      }
      expect(reads[0]?.cache, `${asked}, first read`).toBe('MISS');
      expect(reads[1]?.cache, `${asked}, second read`).toBe('HIT');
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
