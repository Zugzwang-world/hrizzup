import { createHash } from 'node:crypto';
import { type Locator, type Page, expect as soon, test } from '@playwright/test';
import { keepPreviewToolbarOff } from '../support/watch.ts';
import { phone } from './phone.ts';

// A preview that nobody has opened yet takes its time.
const expect = soon.configure({ timeout: 20_000 });

/**
 * Journey: somebody wonders what else their page could be, in the studio. They turn a dial, look at four other ways for a photo, draw
 * a card and pour a list into something, on a page to try things on, which stays in this browser. With a finger on a small phone and
 * with a mouse on a laptop, in Chromium and WebKit.
 */
const SIZES = {
  'on a phone': { ...phone, viewport: { width: 360, height: 740 } },
  'on a laptop': { viewport: { width: 1440, height: 900 } },
};
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  "The builder doesn't exist on production until launch",
);
// On a phone the handle of Vercel's toolbar can lie on a button of ours.
test.beforeEach(({ context }) => keepPreviewToolbarOff(context));

const sheet = (page: Page) => page.locator('[data-mode="edit"]');
const drawer = (page: Page) => page.getByRole('dialog');
// a line that says what was done has one of its own
const undo = (page: Page) => page.getByRole('button', { name: 'Undo', exact: true }).first();
const nothing = (page: Page) => page.getByRole('button', { name: 'Nothing to take back yet' });
/** What stands on the page and how it is drawn, as one short number: the same page has the same one. */
const stands = async (page: Page) => {
  const all = await sheet(page).evaluate((one) =>
    [one, ...one.querySelectorAll<HTMLElement>('.hz-band, .hz-cell, .hz-thing')]
      .map((it) => {
        const { style, dataset, className } = it as HTMLElement;
        // in one order, whichever of them was set last
        const says = [...Object.entries(dataset).map(String), ...style.cssText.split(/; ?/)].sort();
        return [className, ...says, it.textContent].join(' | ');
      })
      .join('\n'),
  );
  return createHash('sha256').update(all).digest('hex').slice(0, 12);
};

/** The same, once nothing on it changes any more: letters that are drawn come a moment after the page. */
const settled = async (page: Page) => {
  let last = '';
  await expect
    .poll(async () => {
      const was = last;
      last = await stands(page);
      return was === last;
    })
    .toBe(true);
  return last;
};

for (const [size, use] of Object.entries(SIZES)) {
  test.describe(size, () => {
    test.use(use);
    const press = (what: Locator) => ('hasTouch' in use ? what.tap() : what.click());
    const tool = async (page: Page, name: string) =>
      press(
        page.getByRole('navigation', { name: 'Tools' }).getByRole('button', { name, exact: true }),
      );
    const open = async (page: Page) => {
      await page.goto('/studio/try/radio');
      await expect(page.locator('[data-stage]').locator('..')).toHaveAttribute(
        'aria-busy',
        'false',
      );
      await expect(nothing(page)).toBeVisible();
    };

    test(`a dial, and one step back · ${size}`, async ({ page }) => {
      await open(page);
      const was = await settled(page);
      await tool(page, 'Look');
      await drawer(page).getByRole('slider', { name: 'Light' }).focus();
      await page.keyboard.press('End');
      await expect.poll(() => stands(page)).not.toBe(was);
      await press(undo(page));
      await expect.poll(() => stands(page)).toBe(was);
      await expect(nothing(page)).toBeVisible();
    });

    test(`four like this · ${size}`, async ({ page }) => {
      await open(page);
      const was = await settled(page);
      const photo = sheet(page).locator('.hz-is-picture').first();
      await photo.scrollIntoViewIfNeeded();
      await press(photo);
      await press(page.getByRole('button', { name: 'Four like this' }));
      const ways = drawer(page).locator('button[aria-pressed]');
      await expect(ways).toHaveCount(4);
      await press(ways.first());
      await expect(ways.first()).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => stands(page)).not.toBe(was);
      const first = await stands(page);
      await press(ways.nth(1));
      await expect(ways.nth(1)).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => stands(page)).not.toBe(first);
      // each of them, an element of the shelf too, was taken by the page
      await expect(page.getByRole('alert').filter({ hasText: /./ })).toHaveCount(0);
      await press(drawer(page).getByRole('button', { name: 'As it was' }));
      await expect.poll(() => stands(page)).toBe(was);
    });

    test(`a part, and the whole page, another way · ${size}`, async ({ page }) => {
      await open(page);
      const was = await settled(page);
      const ways = drawer(page).locator('button[aria-pressed]');
      const try3 = async () => {
        await expect(ways).toHaveCount(4);
        await press(ways.nth(2));
        await expect.poll(() => stands(page)).not.toBe(was);
        // another one takes its place, never on top of it: a step each, and each goes back
        const first = await settled(page);
        await press(ways.nth(3));
        await expect(ways.nth(3)).toHaveAttribute('aria-pressed', 'true');
        await press(drawer(page).getByRole('button', { name: 'Close', exact: true }));
        await press(undo(page));
        await expect.poll(() => stands(page)).toBe(first);
        await press(undo(page));
        await expect.poll(() => stands(page)).toBe(was);
      };
      await tool(page, 'Look');
      await press(drawer(page).getByRole('button', { name: 'Four ways for the whole page' }));
      await try3();
      const words = sheet(page).locator('.hz-is-words').first();
      await words.scrollIntoViewIfNeeded();
      await press(words);
      await press(page.getByRole('button', { name: 'More', exact: true }));
      await press(drawer(page).getByRole('button', { name: 'Choose this part' }));
      await press(page.getByRole('button', { name: 'Change', exact: true }));
      await press(drawer(page).getByRole('button', { name: 'Four like this' }));
      await try3();
    });

    /** Draws until one of them does something at once that `stands` can tell: letters painted another way are only another picture. */
    const drawn = async (page: Page, was: string) => {
      await tool(page, 'Ideas');
      await press(drawer(page).getByRole('tab', { name: 'Cards' }));
      const keep = drawer(page).getByRole('button', { name: 'Keep it' });
      await press(drawer(page).getByRole('button', { name: 'Draw a card' }));
      for (let n = 0; n < 45; n++) {
        if ((await keep.isVisible()) && (await settled(page)) !== was) return keep;
        await press(drawer(page).getByRole('button', { name: 'Another card' }));
      }
      throw new Error('No card did anything');
    };
    const ENDS: Record<string, (page: Page) => Promise<unknown>> = {
      'its cross': (page) =>
        press(drawer(page).getByRole('button', { name: 'Close', exact: true })),
      'the Escape key': (page) => page.keyboard.press('Escape'),
      // on a phone the drawer lies over the tools
      ...('hasTouch' in use ? {} : { 'another drawer': (page) => tool(page, 'Look') }),
    };
    for (const [end, away] of Object.entries(ENDS)) {
      test(`a card is gone with ${end} · ${size}`, async ({ page }) => {
        await open(page);
        const was = await settled(page);
        await drawn(page, was);
        await away(page);
        await expect.poll(() => stands(page)).toBe(was);
        await expect(nothing(page)).toBeVisible();
      });
    }

    test(`a card that is kept is one step, on a further page too · ${size}`, async ({ page }) => {
      await open(page);
      for (const what of ['.hz-is-words', '.hz-is-picture']) {
        const one = sheet(page).locator(what).first();
        await one.scrollIntoViewIfNeeded();
        await press(one);
        await press(page.getByRole('button', { name: 'More', exact: true }));
        await press(drawer(page).getByRole('button', { name: 'What we can mend' }));
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await press(sheet(page).locator('.hz-rooms li a').first());
      await expect(sheet(page).locator('.hz-rooms li a').first()).toHaveAttribute(
        'aria-current',
        'page',
      );
      const was = await settled(page);
      // it shows on the page that is open, not on one they don't see
      const keep = await drawn(page, was);
      const then = await settled(page);
      // a tap on words only chooses while a drawer goes on with it
      const words = sheet(page).locator('[data-field]').first();
      // to where a finger would bring it: under the bar at the top, over the drawer
      await words.evaluate((one) =>
        window.scrollBy(0, one.getBoundingClientRect().top - window.innerHeight / 4),
      );
      await press(words);
      await expect(page.locator('[data-typing]')).toHaveCount(0);
      await press(keep);
      await expect.poll(() => stands(page)).toBe(then);
      await press(undo(page));
      await expect.poll(() => stands(page)).toBe(was);
    });

    test(`a list in the hand, tapped onto the page · ${size}`, async ({ page }) => {
      await open(page);
      await tool(page, 'Ideas');
      await press(drawer(page).getByRole('tab', { name: 'Pour' }));
      await press(drawer(page).getByRole('button', { name: /^Evenings/ }));
      const lit = sheet(page).locator('[data-takes]').first();
      await lit.scrollIntoViewIfNeeded();
      await press(lit);
      const ways = drawer(page).locator('button[aria-pressed]');
      await expect(ways.first()).toBeVisible();
      await press(ways.first());
      await expect(undo(page)).toBeVisible();
    });
  });
}

test.describe('on the smallest phone with the largest text', () => {
  test.use({ ...phone, viewport: { width: 320, height: 640 } });
  test('every drawer fits: nothing runs out of it sideways', async ({ page }) => {
    await page.goto('/studio/try/radio');
    await expect(nothing(page)).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    const box = drawer(page);
    /** What a finger or an eye needs and can't get to: over the drawer's edge, with nothing round it that scrolls sideways. */
    const out = () =>
      box.evaluate((one) => {
        const { left, right } = one.getBoundingClientRect();
        const rolls = (at: Element | null): boolean =>
          !!at &&
          at !== one &&
          (/auto|scroll/.test(getComputedStyle(at).overflowX) || rolls(at.parentElement));
        return [...one.querySelectorAll('button, input, h2, h3, p, legend, textarea')]
          .filter(
            (at) =>
              !at.closest('[inert]') && at.getClientRects().length && !rolls(at.parentElement),
          )
          .filter((at) => {
            const rect = at.getBoundingClientRect();
            return rect.width > 2 && (rect.right > right + 1 || rect.left < left - 1);
          })
          .map((at) => `${at.tagName} ${at.textContent?.slice(0, 40)}`);
      });
    const tool = (name: string) =>
      page
        .getByRole('navigation', { name: 'Tools' })
        .getByRole('button', { name, exact: true })
        .tap();
    await tool('Look');
    for (const tab of await box.getByRole('tab').all()) {
      await tab.tap();
      expect(await out(), (await tab.textContent()) ?? '').toEqual([]);
    }
    await box.getByRole('button', { name: 'Four ways for the whole page' }).tap();
    await expect(box.locator('button[aria-pressed]')).toHaveCount(4);
    expect(await out(), 'four').toEqual([]);
    await box.getByRole('button', { name: 'Close', exact: true }).tap();
    await tool('Ideas');
    for (const tab of await box.getByRole('tab').all()) {
      await tab.tap();
      expect(await out(), (await tab.textContent()) ?? '').toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});
