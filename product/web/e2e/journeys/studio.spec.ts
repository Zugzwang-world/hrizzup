import { type Page, test } from '@playwright/test';
import { begin, expect, isKept, isOpen, press, sheet } from '../support/studio.ts';
import { keepPreviewToolbarOff } from '../support/watch.ts';
import { phone } from './phone.ts';

/**
 * Journey: somebody makes a page. They choose a good start, write their own title, add a list, take one change back, close the
 * studio and find everything as they left it. On a small phone with a finger and on a laptop with a mouse, in Chromium and WebKit,
 * against the real store. The page is the run's own; nobody signs in, so it is tidied away like any draft that nobody kept.
 */
const SIZES = {
  'on a phone': { ...phone, viewport: { width: 360, height: 740 } },
  'on a laptop': { viewport: { width: 1440, height: 900 } },
};

test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  "The builder doesn't exist on production until launch",
);
// It writes, and a check run writes only through its own preview (CLAUDE.md, "How checks behave").
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'staging',
  'It writes, so the checks run it on previews',
);

// Vercel lays its own handle over a preview's page, and a finger would meet that instead of ours.
test.beforeEach(({ context }) => keepPreviewToolbarOff(context));

const title = (page: Page) => sheet(page).locator('.hz-title').first();
const tool = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Tools' }).getByRole('button', { name, exact: true });

for (const [size, use] of Object.entries(SIZES)) {
  test.describe(size, () => {
    test.use(use);

    test(`a page of one's own · ${size}`, async ({ page }) => {
      const isPhone = 'hasTouch' in use;
      const address = await begin(page, 'Radio Bench', isPhone);

      // The first tap chooses, the second one writes.
      await press(title(page), isPhone);
      await expect(page.getByRole('button', { name: 'Change', exact: true })).toBeVisible();
      await press(title(page), isPhone);
      await expect(sheet(page).locator('[data-typing]')).toBeFocused();
      await page.keyboard.press('ControlOrMeta+a');
      await page.keyboard.type('Radios with a second life');
      await page.keyboard.press('Enter');
      await expect(title(page)).toContainText('Radios with a second life');

      await press(tool(page, 'Add'), isPhone);
      // Exact: the shelf in this drawer has elements whose names say "list" too.
      await press(
        page.getByRole('dialog').getByRole('button', { name: 'List', exact: true }),
        isPhone,
      );
      const names = page.getByRole('dialog').locator('[data-row] textarea, [data-row] input');
      await names.first().fill('A new cable');
      await expect(sheet(page).getByText('A new cable')).toBeVisible();
      await page.keyboard.press('Escape');

      // One change back: the list is there and its first line is empty again.
      await press(page.getByRole('button', { name: 'Undo', exact: true }), isPhone);
      await expect(sheet(page).getByText('A new cable')).toBeHidden();
      await isKept(page);

      await page.reload();
      await isOpen(page);
      await expect(title(page)).toContainText('Radios with a second life');
      await expect(sheet(page).getByText('A new cable')).toBeHidden();

      // Without its address: the studio opens what was touched last, and the page stands in the list.
      await page.goto('/studio');
      await isOpen(page);
      await expect(title(page)).toContainText('Radios with a second life');
      await page.goto('/studio/pages');
      const mine = page.getByRole('link', { name: 'Radio Bench' });
      await expect(mine).toHaveCount(1);
      expect(new URL((await mine.getAttribute('href')) ?? '', address).href).toBe(address);
    });
  });
}

/** The same work without a finger or a mouse, on an example page that stays in the browser. */
test('a page changed with the keyboard alone', async ({ page }) => {
  await page.setViewportSize(SIZES['on a laptop'].viewport);
  await page.goto('/studio/try/radio');
  await isOpen(page);
  // The first key brings what listens to the others.
  await page.keyboard.press('Tab');
  const first = sheet(page).getByRole('group').first();
  const id = await first.getAttribute('data-thing');
  const thing = sheet(page).locator(`[data-thing="${id}"]`);
  await thing.focus();

  await page.keyboard.press('Enter');
  await expect(sheet(page).locator('[data-typing]')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Written with keys');
  await page.keyboard.press('Enter');
  await expect(thing).toBeFocused();
  await expect(thing).toContainText('Written with keys');

  await page.keyboard.press('Alt+ArrowDown');
  await expect(page.getByText('It is number 2 of', { exact: false })).toBeAttached();
  await expect(thing).toBeFocused();

  // Its few words are one key away, and Escape goes back.
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Change', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(thing).toBeFocused();

  await page.keyboard.press('Delete');
  await expect(thing).toHaveCount(0);
  await expect(sheet(page).locator('[data-thing]:focus')).toHaveCount(1);
  await page.keyboard.press('ControlOrMeta+z');
  await expect(thing).toContainText('Written with keys');
});
