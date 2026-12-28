import { expect, type Page, test } from '@playwright/test';
import { layoutProblems } from '../layout.ts';
import { phone } from './phone.ts';

/**
 * Journey: coming in, on a phone, in Chromium and WebKit. The Screen check sees the first question; this answers them all, goes back,
 * reloads, and comes to three pages, without an account and without anything being sent anywhere.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  'Nobody comes in on production until launch',
);

const question = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name, exact: true });
const next = (page: Page) => page.getByRole('button', { name: 'Next', exact: true }).click();
const check = (page: Page, name: string) =>
  page.getByRole('checkbox', { name, exact: true }).check();

/** From the first question to the name, once the page's script answers. `before` runs when the first question stands there. */
async function comeIn(page: Page, before?: () => Promise<unknown>) {
  await page.goto('/start');
  await before?.();
  await expect(async () => {
    const me = page.getByRole('button', { name: /^For me/ });
    if (await me.isVisible()) await me.click();
    await expect(question(page, 'What’s your name?')).toBeVisible({ timeout: 500 });
  }).toPass();
}

test('coming in · from the first question to three pages, and back without losing a word', async ({
  page,
}) => {
  await comeIn(page);
  const name = page.getByRole('textbox', { name: 'What’s your name?' });
  await expect(name).toBeFocused();

  // The one thing that can't be left out.
  await name.press('Enter');
  await expect(page.getByText('A name is the one thing a page can’t do without.')).toBeVisible();
  await name.fill('Mira Okafor');
  await name.press('Enter');

  await expect(question(page, 'What should your page do for you?')).toBeVisible();
  await check(page, 'Tell my story');
  await next(page);

  await check(page, 'Books');
  await page.getByLabel('Something else').fill('Tide tables');
  await page.getByLabel('Something else').press('Enter');
  await expect(page.getByRole('checkbox', { name: 'Tide tables' })).toBeChecked();
  expect(await layoutProblems(page)).toEqual([]);

  // Back twice with the browser's own button, then a reload: every answer is still there.
  await page.goBack();
  await expect(page.getByRole('checkbox', { name: 'Tell my story' })).toBeChecked();
  await page.goBack();
  await page.reload();
  await expect(name).toHaveValue('Mira Okafor');
  await next(page);
  await next(page);
  await expect(page.getByRole('checkbox', { name: 'Books' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Tide tables' })).toBeChecked();
  await next(page);

  await page.getByRole('button', { name: 'A few words' }).click();
  await page.getByRole('textbox', { name: 'What would you say?' }).fill('I repair clocks.');
  await next(page);

  await expect(question(page, 'Three beginnings')).toBeVisible();
  const pages = page.getByRole('article');
  await expect(pages).toHaveCount(1);
  await expect(pages.getByText('Mira Okafor').first()).toBeVisible();
  await page.getByRole('button', { name: 'The next page' }).click();
  await expect(page.getByText('Page 2 of 3')).toBeVisible();
  expect(await layoutProblems(page)).toEqual([]);

  // What isn't true goes, and the pages change with it.
  await page.getByRole('button', { name: 'Cross out Books' }).click();
  await expect(page.getByRole('button', { name: 'Cross out Books' })).toHaveCount(0);
  await expect(pages.getByText('Books')).toHaveCount(0);
  await expect(pages.getByText(/Tide tables/).first()).toBeVisible();
});

test('coming in · everything but the name can be left out', async ({ page }) => {
  await comeIn(page);
  await page.getByRole('textbox', { name: 'What’s your name?' }).fill('Mira');
  await next(page);
  await page.getByRole('button', { name: 'Skip this' }).click();
  await expect(question(page, 'What do you love?')).toBeVisible();
  await page.getByRole('button', { name: 'Skip this' }).click();
  await page.getByRole('button', { name: 'Nothing yet' }).click();
  await expect(question(page, 'Three beginnings')).toBeVisible();
  await expect(page.getByText('Only the name so far.')).toBeVisible();

  // Keeping it, first without a connection. The answers of the builder's own calls stand in for them: a check leaves no draft behind.
  await page.route('**/api/studio/page.start', (route) => route.abort());
  const take = page.getByRole('button', { name: 'This one' });
  await take.click();
  await expect(page.getByRole('alert').filter({ hasText: 'No connection' })).toBeVisible();
  const id = 'p_aaaabbbbcccc';
  await page.route('**/api/studio/page.start', (route) =>
    route.fulfill({ json: { ok: true, id, rev: 0, page: {}, files: {} } }),
  );
  await page.route('**/studio?page=*', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<h1>The studio</h1>' }),
  );
  await take.click();
  await expect(page).toHaveURL(new RegExp(`/studio\\?page=${id}$`));

  // And back, to take another one.
  await page.goBack();
  await expect(question(page, 'Three beginnings')).toBeVisible();
  await expect(take).toBeEnabled();
  await take.click();
  await expect(page).toHaveURL(new RegExp(`/studio\\?page=${id}$`));
});

test('coming in · a connection that breaks on the way loses nothing', async ({ page }) => {
  const code = '**/_next/static/chunks/**';
  await comeIn(page, () => page.route(code, (route) => route.abort()));
  await page.getByRole('textbox', { name: 'What’s your name?' }).fill('Mira');
  await next(page);
  await page.getByRole('button', { name: 'Skip this' }).click();
  await page.getByRole('button', { name: 'Skip this' }).click();
  await page.getByRole('button', { name: 'Nothing yet' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Everything you told us is still here.' }),
  ).toBeVisible();
  await page.unroute(code);
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(question(page, 'Three beginnings')).toBeVisible();
});

test('coming in · an address nobody can go to is said so, and a wrong file too', async ({
  page,
}) => {
  await comeIn(page);
  await page.getByRole('textbox', { name: 'What’s your name?' }).fill('Mira');
  await next(page);
  await page.getByRole('button', { name: 'Skip this' }).click();
  await page.getByRole('button', { name: 'Skip this' }).click();
  await page.getByRole('button', { name: 'A link' }).click();
  await page.getByRole('textbox', { name: 'Where is it?' }).fill('nowhere');
  await next(page);
  await expect(page.getByText('That isn’t an address yet.')).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: 'A photo' }).click();
  await page
    .getByLabel('Choose a photo')
    .setInputFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no photo') });
  await expect(page.getByText('This browser can’t open that file as a photo.')).toBeVisible();
});
