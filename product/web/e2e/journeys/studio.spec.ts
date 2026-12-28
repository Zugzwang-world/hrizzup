import { type Locator, type Page, expect as soon, test } from '@playwright/test';
import { phone } from './phone.ts';

// A preview that nobody has opened yet takes its time.
const expect = soon.configure({ timeout: 20_000 });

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

const sheet = (page: Page) => page.locator('[data-mode="edit"]');
const title = (page: Page) => sheet(page).locator('.hz-title').first();
const tool = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Tools' }).getByRole('button', { name, exact: true });
const press = (what: Locator, isPhone: boolean, timeout = 20_000) =>
  isPhone ? what.tap({ timeout }) : what.click({ timeout });

/** The studio rests until its script answers; after that a change can be made. */
const isOpen = async (page: Page) => {
  await expect(page.locator('[data-stage]').locator('..')).toHaveAttribute('aria-busy', 'false');
};
/** Everything is with the server, so another screen would see it too. */
const isKept = (page: Page) => expect(page.locator('[data-saved="yes"]')).toHaveCount(1);

for (const [size, use] of Object.entries(SIZES)) {
  test.describe(size, () => {
    test.use(use);

    test(`a page of one's own · ${size}`, async ({ page }) => {
      const isPhone = 'hasTouch' in use;
      await page.goto('/studio');
      // Whoever has no page yet is shown where one can begin.
      await expect(page).toHaveURL(/\/studio\/pages$/);
      await expect(page.getByRole('heading', { name: 'Make a page' })).toBeVisible();
      const start = page.getByRole('listitem').filter({ hasText: 'Radio Bench' });
      // Tapped before the screen's script answers, nothing happens: then once more.
      await expect(async () => {
        await press(start.getByRole('button'), isPhone, 1_000);
        const begins = page.locator('li[aria-busy="true"]').or(sheet(page));
        await expect(begins.first()).toBeVisible({ timeout: 1_000 });
      }).toPass();
      await expect(page).toHaveURL(/\/studio\?page=p_/, { timeout: 40_000 });
      await isOpen(page);
      const address = page.url();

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
      await press(page.getByRole('dialog').getByRole('button', { name: 'List' }), isPhone);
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
