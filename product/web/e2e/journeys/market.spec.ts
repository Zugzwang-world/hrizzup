import { expect, test } from '@playwright/test';
import { phone } from './phone.ts';

/**
 * Journey: somebody sees a thing in the marketplace, likes it, and takes it, on a phone, in Chromium and WebKit. Two taps from "I like
 * that" to their own page.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  'Production shows the holding page until launch',
);

test('the marketplace · a whole page opens, and its look can be taken', async ({ page }) => {
  await page.goto('/market');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  const shelf = page.getByRole('region', { name: 'Whole pages' });
  await shelf.scrollIntoViewIfNeeded();
  await shelf.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/market\/page\/[a-z-]+$/);
  const take = page.getByRole('button', { name: 'Give my page this look' });
  await expect(take).toBeVisible();
  await expect(page.getByText('An example. Nobody real.')).toBeVisible();
  const look = new URL(page.url()).pathname;
  // The whole page, and from its end back to its look.
  await page.getByRole('link', { name: 'See the whole page' }).click();
  await expect(page).toHaveURL(/\/home\/[a-z-]+$/);
  await page.getByRole('link', { name: 'Take this look' }).click();
  await expect(page).toHaveURL(look);
});

test('the marketplace · two taps from a page somebody likes to their own', async ({ page }) => {
  // The builder's calls answer from here: a check run leaves no page of its own behind.
  const sent: string[] = [];
  let step: unknown;
  await page.route('**/api/studio/*', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
    const input = route.request().postDataJSON();
    sent.push(name);
    if (name === 'steps.add') step = input.steps[0];
    const answers: Record<string, unknown> = {
      'page.mine': { ok: true, pages: [] },
      'page.start': { ok: true, id: 'p_mine0000000000', rev: 0, page: input.page },
      'steps.add': { ok: true, rev: 1, refused: [], steps: [] },
    };
    await route.fulfill({ json: answers[name] });
  });
  await page.route('**/studio?**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>My page</h1>' }),
  );
  await page.goto('/market');
  const shelf = page.getByRole('region', { name: 'Whole pages' });
  const liked = shelf.getByRole('link').first();
  await liked.scrollIntoViewIfNeeded();
  await liked.click();
  await expect(page).toHaveURL(/\/market\/page\//);
  // The shelves asked for a page of theirs too; from here on it is the tap that counts.
  sent.length = 0;
  const take = page.getByRole('button', { name: 'Give my page this look' });
  // Until the page's script answers, a tap does nothing yet.
  await expect(async () => {
    if (sent.length === 0) await take.click({ timeout: 500 });
    await expect(page).toHaveURL('/studio?page=p_mine0000000000', { timeout: 1500 });
  }).toPass();
  expect(sent).toEqual(['page.mine', 'page.start', 'steps.add']);
  expect(step).toMatchObject({ ops: [{ do: 'set', at: 'look' }] });
});

test('the marketplace · a remix of a remix of a remix shows its whole way back', async ({
  page,
}) => {
  await page.goto('/market/page/behind-the-station');
  const way = page
    .getByRole('heading', { name: 'This look was remixed from' })
    .locator('xpath=following-sibling::ol[1]');
  await expect(way.getByRole('link')).toHaveText(['Lou', 'The Bicycle Clinic', 'Samira']);
  await way.getByRole('link', { name: 'Samira' }).click();
  await expect(page).toHaveURL(/\/market\/page\/samira$/);
  await expect(page.getByRole('heading', { name: 'This look was remixed from' })).toHaveCount(0);
  await page.getByRole('link', { name: 'The Bicycle Clinic' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'The Bicycle Clinic' })).toBeVisible();
});

test('the marketplace · what isn’t there says so', async ({ page }) => {
  const answer = await page.goto('/market/element/nothing-by-this-name');
  expect(answer?.status()).toBe(404);
});
