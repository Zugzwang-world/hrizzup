import { expect, test } from '@playwright/test';
import { pages, pagesIn, type Page as SitePage } from '../pages.ts';
import { watch, watchLoading } from '../support/watch.ts';
import { phone } from './phone.ts';

/**
 * Journey: every page opens. Each page in pages.ts, opened as a visitor would on a phone, in
 * Chromium and WebKit: it answers as it should, shows its heading, and nothing on it breaks
 * (no script error, no request of ours that fails). Then a visitor moves between the pages
 * through their own links.
 */
test.use(phone);

/** Whether the page exists where the checks run (global-setup.ts reads the environment). */
function existsHere(sitePage: SitePage): boolean {
  return pagesIn(process.env.SCREEN_CHECK_ENVIRONMENT).includes(sitePage);
}

for (const sitePage of pages) {
  test(`${sitePage.name} opens`, async ({ page, baseURL }) => {
    const address = new URL(sitePage.path, baseURL ?? 'http://localhost:3000');
    // A page that doesn't exist here (the sign-in test page, on production) must answer 404.
    const status = existsHere(sitePage) ? (sitePage.status ?? 200) : 404;
    const problems = watch(page, address.origin, status >= 400 ? address.href : undefined);
    const settled = watchLoading(page);
    const response = await page.goto(sitePage.path);
    expect(response?.status(), `${sitePage.path} answers`).toBe(status);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(/Hrizzup/);
    await page.waitForLoadState('load');
    await settled();
    expect(problems).toEqual([]);
  });
}

test('a visitor moves between the pages through their links', async ({ page }) => {
  // `/` is the front everywhere but on production, which keeps its holding page until launch.
  const production = process.env.SCREEN_CHECK_ENVIRONMENT === 'production';
  const home = page.locator(`[data-page="${production ? 'holding' : 'front'}"]`);
  const settled = watchLoading(page);
  await page.goto('/');
  await expect(home).toBeVisible();

  await page
    .getByRole('navigation', { name: 'Legal' })
    .getByRole('link', { name: 'Privacy' })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();

  await page
    .getByRole('navigation', { name: 'Legal' })
    .getByRole('link', { name: 'Terms' })
    .click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Terms');

  await page.getByRole('link', { name: 'Hrizzup', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(home).toBeVisible();

  // As a visitor would, let the page finish loading before going to another address: Next.js
  // turns a page fetch cut off by leaving (one still in flight from an earlier click) into a full
  // load of that page, which would take over this one (seen in WebKit on GitHub's slower runners).
  await settled();
  const missing = await page.goto('/this-page-does-not-exist');
  expect(missing?.status()).toBe(404);
  await page.getByRole('link', { name: 'Back to the home page' }).click();
  await expect(home).toBeVisible();
});
