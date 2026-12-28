import { type Locator, type Page, expect as soon } from '@playwright/test';

/** What every journey through the studio does: opening it, beginning a page, pressing with a finger or a mouse. */

// A preview that nobody has opened yet takes its time.
export const expect = soon.configure({ timeout: 20_000 });

export const sheet = (page: Page) => page.locator('[data-mode="edit"]');
export const press = (what: Locator, isPhone: boolean, timeout = 20_000) =>
  isPhone ? what.tap({ timeout }) : what.click({ timeout });

/** The studio rests until its script answers; after that a change can be made. */
export const isOpen = async (page: Page) => {
  await expect(page.locator('[data-stage]').locator('..')).toHaveAttribute('aria-busy', 'false');
};
/** Everything is with the server, so another screen would see it too. */
export const isKept = (page: Page) => expect(page.locator('[data-saved="yes"]')).toHaveCount(1);

/** Somebody without a page makes one from a good start, and answers with where it opened. */
export async function begin(page: Page, start: string, isPhone: boolean): Promise<string> {
  await page.goto('/studio');
  // Whoever has no page yet is shown where one can begin.
  await expect(page).toHaveURL(/\/studio\/pages$/);
  await expect(page.getByRole('heading', { name: 'Make a page' })).toBeVisible();
  const card = page.getByRole('listitem').filter({ hasText: start });
  // Tapped before the screen's script answers, nothing happens: then once more.
  await expect(async () => {
    await press(card.getByRole('button'), isPhone, 1_000);
    const begins = page.locator('li[aria-busy="true"]').or(sheet(page));
    await expect(begins.first()).toBeVisible({ timeout: 1_000 });
  }).toPass();
  await expect(page).toHaveURL(/\/studio\?page=p_/, { timeout: 40_000 });
  await isOpen(page);
  return page.url();
}
