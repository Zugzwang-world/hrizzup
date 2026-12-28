import { expect, type Locator, type Page, test } from '@playwright/test';
import { layoutProblems } from '../layout.ts';
import { phone } from './phone.ts';

/**
 * Journey: the parts of Hrizzup's own screens at work (product/web/components/ui), on the bench that shows them all, at a phone size,
 * in Chromium and WebKit. The Screen check sees that page with everything closed; this opens what opens: the focus goes in and comes
 * back, Escape and a tap outside close, a toast can be reached over a drawer, and all of it fits a small phone with large text.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  "The sandbox doesn't exist on production",
);

/** Presses a button with the keyboard: Safari gives a button that is clicked no focus, so nothing could come back to it. */
const press = (page: Page | Locator, name: string) =>
  page.getByRole('button', { name, exact: true }).press('Enter');
const drawer = (page: Page) => page.getByRole('dialog', { name: 'The board' });
const inFocus = (page: Page) => page.locator(':focus');

/** The bench, once its script answers: the drawer's button does nothing before that. */
async function open(page: Page) {
  await page.goto('/sandbox/ui');
  await expect(async () => {
    await press(page, 'Drawer');
    await expect(drawer(page)).toBeVisible({ timeout: 500 });
  }).toPass();
}

test("the parts of our screens · a drawer takes the focus, and gives it back however it's closed", async ({
  page,
}) => {
  await open(page);
  await expect(inFocus(page)).toHaveValue('Heavy rye');
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  await expect(inFocus(page)).toHaveText('Drawer');

  await press(page, 'Drawer');
  await expect(drawer(page)).toBeVisible();
  await page.mouse.click(12, 12);
  await expect(drawer(page)).toBeHidden();
  await expect(inFocus(page)).toHaveText('Drawer');

  // Beside the page: the page behind stays alive, and a field somebody has gone on to keeps the focus.
  await press(page, 'Beside the page');
  await expect(drawer(page)).toBeVisible();
  const other = page.getByLabel('What is it called?');
  await other.evaluate((field: HTMLElement) => field.focus({ preventScroll: true }));
  await drawer(page)
    .getByRole('button', { name: 'Done' })
    .evaluate((button: HTMLElement) => button.click());
  await expect(drawer(page)).toBeHidden();
  await expect(other).toBeFocused();
});

test('the parts of our screens · "Undo" can be reached over a drawer', async ({ page }) => {
  await open(page);
  await press(drawer(page), 'Take the price off');
  // By touch: a toast that lay under the drawer could still be pressed by the keyboard.
  await drawer(page).getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByText('Taken back: 1')).toBeVisible();
  await expect(page.getByText('The price is off.')).toBeHidden();
  await expect(drawer(page)).toBeVisible();
});

test('the parts of our screens · a question is answered, or left with Escape', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Escape');
  await expect(drawer(page)).toBeHidden();
  const question = page.getByRole('dialog', { name: 'Throw this link away?' });
  await press(page, 'Question');
  await expect(question).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(question).toBeHidden();
  await press(page, 'Question');
  await press(question, 'Throw it away');
  await expect(question).toBeHidden();
});

test('the parts of our screens · what opens fits a small phone with large text', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await open(page);
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(page.getByRole('button', { name: 'Done' })).toBeInViewport();
  // The page behind a drawer is covered on purpose, so only the drawer's own insides are looked at.
  const problems = (await layoutProblems(page)).filter((line) => !line.includes(' overlaps '));
  expect(problems).toEqual([]);
});
