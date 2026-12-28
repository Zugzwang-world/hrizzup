import { expect, type Page, test } from '@playwright/test';
import { layoutProblems } from '../layout.ts';
import { keepPreviewToolbarOff } from '../support/watch.ts';
import { phone } from './phone.ts';

/**
 * Journey: the Look drawer at work (product/web/components/remix), on the small page of its own that the sandbox gives it, at a phone
 * size, in Chromium and WebKit. The drawer comes when it is opened; this turns the dials by finger and by keys,
 * takes colours, and opens every view with large text.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  "The sandbox doesn't exist on production",
);
// On a phone the handle of Vercel's toolbar can lie on a button of ours.
test.beforeEach(({ context }) => keepPreviewToolbarOff(context));

const sheet = (page: Page) => page.locator('.hz-sheet');
const ground = (page: Page) => sheet(page).evaluate((one) => getComputedStyle(one).backgroundColor);
const steps = (page: Page) => page.getByTestId('looks-steps');
const dial = (page: Page, name: string) => page.getByRole('slider', { name });

/** The bench, once its script answers. */
async function open(page: Page) {
  await page.goto('/sandbox/remix');
  await expect(async () => {
    const drawer = page.getByRole('button', { name: 'Open the Look drawer' });
    if (await drawer.isVisible()) await drawer.click();
    const more = page.getByRole('button', { name: 'More examples' });
    if (await more.isVisible()) await more.click();
    await page.getByRole('tab', { name: 'Colours' }).click({ timeout: 2000 });
    await expect(page.getByText('Its five colours')).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.getByRole('tab', { name: 'Mood' }).click();
}

test('looks · a dial is turned by finger: the page turns with it, and one step is kept', async ({
  page,
}) => {
  await open(page);
  const made = await ground(page);
  const light = dial(page, 'Light');
  await light.scrollIntoViewIfNeeded();
  const box = await light.boundingBox();
  if (!box) throw new Error('The dial has no place');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.9, y, { steps: 5 });
  await expect.poll(() => ground(page)).not.toBe(made);
  await expect(steps(page)).toHaveText('0');
  await page.mouse.up();
  await expect(steps(page)).toHaveText('1');
  await expect(page.getByTestId('looks-last')).toHaveText('Made it darker');

  await page.getByRole('button', { name: 'Back to the middle' }).press('Enter');
  await expect(light).toHaveValue('50');
  await expect(light).toBeFocused();
  expect(await ground(page)).toBe(made);
  await expect(steps(page)).toHaveText('2');
});

test('looks · a dial is turned by keys, out of the middle too, and kept when the key goes up', async ({
  page,
}) => {
  await open(page);
  const age = dial(page, 'Age');
  await age.focus();
  await page.keyboard.press('ArrowRight');
  await expect(age).toHaveValue('51');
  await expect(steps(page)).toHaveText('1');
  // held down: many shades, one step
  for (let n = 0; n < 12; n++) await page.keyboard.down('ArrowRight');
  await expect(age).toHaveValue('63');
  await expect(steps(page)).toHaveText('1');
  await page.keyboard.up('ArrowRight');
  await expect(steps(page)).toHaveText('2');
  await expect(age).toHaveAttribute('aria-valuetext', '26 of 100 towards Worn');
});

test('looks · a chosen colour is kept, also when the view is left over an open palette', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('tab', { name: 'Colours' }).click();
  const pick = (to: string, sort: 'input' | 'change') =>
    page.getByLabel('Ground', { exact: true }).evaluate(
      (field: HTMLInputElement, [colour, name]) => {
        // as a palette does it: React listens to the field's own setter
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
          field,
          colour,
        );
        field.dispatchEvent(new Event(name, { bubbles: true }));
      },
      [to, sort] as const,
    );
  await pick('#ffe066', 'input');
  await expect.poll(() => ground(page)).toBe('rgb(255, 224, 102)');
  await expect(steps(page)).toHaveText('0');
  await pick('#ffe066', 'change');
  await expect(steps(page)).toHaveText('1');

  await pick('#66ddff', 'input');
  await page.getByRole('tab', { name: 'Ground' }).click();
  await expect(steps(page)).toHaveText('2');
  expect(await ground(page)).toBe('rgb(102, 221, 255)');
});

test('looks · every view fits a small phone with large text', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  for (const view of ['Mood', 'Colours', 'Ground', 'Letters']) {
    await page.getByRole('tab', { name: view, exact: true }).click();
    await expect(page.getByRole('tab', { name: view, exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect.poll(() => layoutProblems(page), { message: view }).toEqual([]);
  }
});
