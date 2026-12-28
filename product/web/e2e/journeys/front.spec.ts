import { expect, test } from '@playwright/test';
import { layoutProblems } from '../layout.ts';
import { showAll } from '../support/draws-later.ts';
import { phone } from './phone.ts';

/**
 * Journey: the front as a visitor meets it, on a phone, in Chromium and WebKit. The Screen check sees it at rest; this touches it: the
 * pages on its first screen turn and stop, the search finds and says when it doesn't, a gift opens, and a page opens whole.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  'Production shows the holding page until launch',
);

test('the front · says what it is, and leads to a page of your own', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-page="front"]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Make your page' }).first()).toHaveAttribute(
    'href',
    '/start',
  );
  await page.getByRole('link', { name: 'Make one for somebody' }).click();
  await expect(page).toHaveURL(/\/start\/gift$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Who is it for?' })).toBeVisible();
});

test('the front · its pages turn by hand, and stay where they were put', async ({ page }) => {
  await page.goto('/');
  const names = page.getByRole('group', { name: 'Pages to look at' }).getByRole('button');
  await expect(names).toHaveCount(3);
  await expect(async () => {
    await names.nth(1).click();
    await expect(names.nth(1)).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
  }).toPass();
  await expect(names.nth(0)).toHaveAttribute('aria-pressed', 'false');
});

test('the front · finds a page by a name, a trade or a town, and says when there is none', async ({
  page,
}) => {
  await page.goto('/');
  const part = page.getByRole('region', { name: 'Made with Hrizzup' });
  const find = part.getByRole('searchbox');
  const found = part.getByRole('article');
  const all = await found.count();
  expect(all).toBeGreaterThan(2);
  // Without its accents, as somebody types it who only heard the name.
  await expect(async () => {
    await find.fill('ines');
    await expect(found).toHaveCount(1, { timeout: 500 });
  }).toPass();
  await find.fill('porto');
  await expect(found).toHaveCount(1);
  await find.fill('a trade nobody has');
  await expect(found).toHaveCount(0);
  await expect(part.getByText('Nobody like that here yet.')).toBeVisible();
  await expect(part.getByRole('link', { name: 'Make the first one' })).toHaveAttribute(
    'href',
    '/start',
  );
  await find.fill('');
  await expect(found).toHaveCount(all);
});

test('the front · a gift opens with a tap, and fits the phone open too', async ({ page }) => {
  await page.goto('/');
  const part = page.getByRole('region', { name: 'Made for somebody else' });
  const gift = part.getByRole('article').first();
  const open = gift.getByRole('button', { name: /Open it$/ });
  await expect(async () => {
    await open.click();
    await expect(open).toBeHidden({ timeout: 500 });
  }).toPass();
  // Whoever opened it stands on the page that was inside, with a keyboard too.
  await expect(gift.getByRole('link', { name: /^Open the page of/ })).toBeFocused();
  await showAll(page);
  expect(await layoutProblems(page)).toEqual([]);
});

test('the front · a page on it opens whole', async ({ page }) => {
  await page.goto('/');
  const part = page.getByRole('region', { name: 'Made with Hrizzup' });
  await part.getByRole('link', { name: 'Open the page of Inês Falcão' }).click();
  await expect(page).toHaveURL(/\/home\/ines$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByText('An example. Nobody real.')).toBeVisible();
});
