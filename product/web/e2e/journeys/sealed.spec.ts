import { expect, test } from '@playwright/test';
import { type SealedSites, sealedSites } from '../support/sealed-site.ts';

/**
 * The seal round an element (docs/design/embed.md, sections 3 and 4), in both engines: an element gets everything it needs, and nothing it
 * must not have. It runs on two small sites of its own on this machine, through the same code that serves the real elements, since a
 * hostile element has no place on the shelf. A browser that opens a new way out fails this test before anybody finds it.
 */

let sites: SealedSites;
test.beforeEach(async () => {
  sites = await sealedSites();
});
test.afterEach(() => sites.close());

type Reporting = Window & { report?: unknown };
const reportOf = async (page: import('@playwright/test').Page): Promise<unknown> => {
  await page.waitForFunction(() => (window as Reporting).report !== undefined, undefined, {
    timeout: 60_000,
  });
  return page.evaluate(() => (window as Reporting).report);
};

test('an element has all it needs, and reaches nothing around it', async ({ page }) => {
  await page.goto(sites.page('needs'));
  const report = (await reportOf(page)) as Record<string, string>;
  const all = Object.entries(report);
  const bad = all.filter(([name]) => name.startsWith('BAD'));
  expect(Object.fromEntries(all.filter((one) => !bad.includes(one)))).toEqual({
    'its style': 'yes',
    'its picture': 'yes',
    'its data': 'yes',
    'its module': 'yes',
    'a module from data:': 'yes',
    'a module from blob:': 'yes',
    'a worker from blob:': 'yes',
    'a worker from data:': 'yes',
    'a worklet from data:': 'yes',
    'a worklet from its file': 'yes',
    'web assembly': 'yes',
    "the person's picture": 'yes',
    "the person's sound in a piece": '206 bytes 100-199/8044 100',
    'its sound decoded': '0.5 s',
    "the person's sound played": 'yes',
  });
  expect(bad.length).toBeGreaterThan(10);
  expect(bad.filter(([, came]) => came !== 'no')).toEqual([]);
  // It tried to leave, and is still where it was.
  await page.waitForTimeout(2000);
  expect(sites.asked).toEqual([]);
  expect(sites.arrived).toEqual([]);
  expect(page.url()).toBe(sites.page('needs'));
});

test('nothing gets out but by the ways we know', async ({ page, browserName }) => {
  await page.goto(sites.page('ways-out'));
  const { tried } = (await reportOf(page)) as { tried: string[] };
  expect(tried.length).toBeGreaterThan(35);
  await page.waitForTimeout(1000);
  // Safari's engine sends the report of a policy an element writes for itself. The packer refuses an element that has one.
  const known = browserName === 'webkit' ? ['/report'] : [];
  expect(sites.arrived.filter((one) => !known.includes(one))).toEqual([]);
});

/** The ways that both engines know and that need nobody's tap. */
const OPEN_TO_ALL = [
  ...['beacon', 'download', 'embed', 'event-source', 'fetch', 'fetch-that-outlives-us'],
  ...['fetch-unread', 'film', 'frame-from-blob', 'frame-from-data', 'frame-of-its-own', 'module'],
  ...[
    'modulepreload',
    'object',
    'picture',
    'picture-in-svg',
    'ping',
    'poster',
    'preload',
    'script',
  ],
  ...['style-font', 'style-import', 'style-picture', 'stylesheet', 'worker-from-blob'],
  ...['worker-from-data', 'xhr'],
];

test('without its seal the same element gets out by them, so the test above sees what it should', async ({
  page,
}) => {
  await page.goto(sites.page('ways-out', 'open'));
  await reportOf(page);
  await expect
    .poll(() => OPEN_TO_ALL.filter((way) => !sites.arrived.includes(`/${way}`)))
    .toEqual([]);
  expect(sites.arrived).toContain('/socket (socket)');
});
