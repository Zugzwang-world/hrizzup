import { expect, type Page, test } from '@playwright/test';
import { layoutProblems } from '../layout.ts';
import { keepPreviewToolbarOff } from '../support/watch.ts';
import { phone } from './phone.ts';

/**
 * Journey: four varied ways to be, pouring one thing into another, and taking one thing only from somebody's page
 * (product/web/components/remix), on the small page of its own that the sandbox gives them, at a phone size, in Chromium and WebKit.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  "The sandbox doesn't exist on production",
);
// On a phone the handle of Vercel's toolbar can lie on a button of ours.
test.beforeEach(({ context }) => keepPreviewToolbarOff(context));

const sheet = (page: Page) => page.locator('.hz-sheet[data-mode="edit"]');
const steps = (page: Page) => page.getByTestId('mix-steps');
const view = (page: Page, name: string) => page.getByRole('tab', { name, exact: true });
/** What stands on the page, in its order, how it is made and held. */
const stands = (page: Page) =>
  sheet(page).evaluate((one) =>
    [...one.querySelectorAll<HTMLElement>('.hz-band, .hz-thing')]
      .map((it) => [it.className, it.dataset.thing, it.dataset.tie, it.textContent].join(' | '))
      .join('\n'),
  );
/** The small pictures of what could be. */
const ways = (page: Page) => page.getByRole('tabpanel').locator('button[aria-pressed]');

async function open(page: Page, name: string) {
  await page.goto('/sandbox/remix');
  await expect(async () => {
    const bench = page.getByRole('button', { name: 'Open four, pour, cards and take' });
    if (await bench.isVisible()) await bench.click();
    await view(page, name).click({ timeout: 2000 });
    await expect(view(page, name)).toHaveAttribute('aria-selected', 'true', { timeout: 500 });
  }).toPass();
}

test('mixing · four ways for a list: one is on the page at once, the next takes its place, and four more are others', async ({
  page,
}) => {
  await open(page, 'This list');
  await expect(ways(page)).toHaveCount(4);
  const names = await ways(page).allInnerTexts();
  expect(new Set(names).size).toBe(4);
  const was = await stands(page);
  await ways(page).first().click();
  await expect(ways(page).first()).toHaveAttribute('aria-pressed', 'true');
  await expect(steps(page)).toHaveText('1');
  await expect.poll(() => stands(page)).not.toBe(was);
  await ways(page).nth(1).click();
  await expect(ways(page).first()).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'As it was' }).click();
  await expect.poll(() => stands(page)).toBe(was);
  await page.getByRole('button', { name: 'Four more' }).click();
  await expect.poll(() => ways(page).allInnerTexts()).not.toEqual(names);
  for (const name of await ways(page).allInnerTexts()) expect(names).not.toContain(name);
});

test('mixing · a picture in the hand: what can take it lights up, and a tap on the page puts it there', async ({
  page,
}) => {
  await open(page, 'Pour');
  await page.getByRole('button', { name: 'Oak, waxed', exact: true }).click();
  const hill = sheet(page).locator('[data-thing="t_hill0000"]');
  await expect(hill).toHaveAttribute('data-takes', '');
  await hill.click();
  await page.getByRole('button', { name: 'In its place' }).click();
  await expect(steps(page)).toHaveText('1');
  await expect(hill.locator('img')).toHaveAttribute('src', /7a4a26/);
  await page.getByRole('button', { name: 'Put it down' }).click();
  await expect(page.getByText('Take something in your hand')).toBeVisible();
});

/** Takes something into the hand with the mouse and carries it over a thing on the page. */
async function carry(page: Page, name: string | RegExp, to: string) {
  const it = page.getByRole('button', { name });
  await it.scrollIntoViewIfNeeded();
  const from = await it.boundingBox();
  if (!from) throw new Error('Nothing to carry');
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y + 30, { steps: 3 });
  await expect(page.getByText('In your hand')).toBeVisible();
  const thing = sheet(page).locator(`[data-thing="${to}"]`);
  await thing.scrollIntoViewIfNeeded();
  const box = await thing.boundingBox();
  if (!box) throw new Error('Nowhere to carry it');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
}
const carried = (page: Page) => page.locator('[data-carried]');

test('mixing · carried over with a mouse: what the page shows on the way is what letting go keeps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'Pour');
  const was = await stands(page);
  // a list beside a picture: the page moves away under the pointer, and it still counts
  await carry(page, /^Frames/, 't_hill0000');
  await expect.poll(() => stands(page)).not.toBe(was);
  await expect(steps(page)).toHaveText('0');
  const shown = await stands(page);
  await page.mouse.up();
  await expect(steps(page)).toHaveText('1');
  await expect(ways(page).first()).toHaveAttribute('aria-pressed', 'true');
  expect(await stands(page)).toBe(shown);
  await expect(carried(page)).toHaveCount(0);
});

test('mixing · what was dropped somewhere once is not dropped again when that place comes back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'Pour');
  await carry(page, /^Frames/, 't_hill0000');
  await page.mouse.up();
  await expect(steps(page)).toHaveText('1');
  await page.getByRole('button', { name: 'Without the hill' }).click();
  await expect(sheet(page).locator('[data-thing="t_hill0000"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'With the hill again' }).click();
  await expect(sheet(page).locator('[data-thing="t_hill0000"]')).toHaveCount(1);
  await expect(page.getByText('Whatever can take it')).toBeVisible();
  await expect(steps(page)).toHaveText('1');
});

test('mixing · Escape on the way lets go of it, and nothing stays behind', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'Pour');
  const was = await stands(page);
  await carry(page, 'Night cinema', 't_list0000');
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await expect(carried(page)).toHaveCount(0);
  await page.mouse.up();
  await expect(steps(page)).toHaveText('0');
  expect(await stands(page)).toBe(was);
});

test('mixing · closing the drawer on the way lets go of it, too', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page, 'Pour');
  const was = await stands(page);
  await carry(page, /^Frames/, 't_hill0000');
  await expect.poll(() => stands(page)).not.toBe(was);
  await view(page, 'One thing').focus();
  await page.keyboard.press('Enter');
  await expect(carried(page)).toHaveCount(0);
  await expect.poll(() => stands(page)).toBe(was);
  await page.mouse.up();
  await expect(steps(page)).toHaveText('0');
});

test('mixing · by keys alone: the keyboard stays where the work is', async ({ page }) => {
  await open(page, 'Pour');
  const press = async (name: string) => {
    await page.getByRole('button', { name, exact: true }).focus();
    await page.keyboard.press('Enter');
  };
  const inside = () =>
    page.evaluate(() => document.activeElement?.closest('[role="tabpanel"]') !== null);
  await page.getByRole('button', { name: 'Your line' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'In your hand' })).toBeFocused();
  await press('The whole page');
  await expect.poll(inside).toBe(true);
  await ways(page).first().focus();
  await page.keyboard.press('Enter');
  await expect(steps(page)).toHaveText('1');
  await press('As it was');
  await expect(ways(page).first()).toBeFocused();
  await press('Somewhere else');
  await expect.poll(inside).toBe(true);
  await press('Put it down');
  await expect(page.getByRole('heading', { name: 'Take something in your hand' })).toBeFocused();
});

test('mixing · a thing that was chosen already can be tapped again', async ({ page }) => {
  await open(page, 'Pour');
  const hill = sheet(page).locator('[data-thing="t_hill0000"]');
  await hill.click();
  await page.getByRole('button', { name: 'Oak, waxed', exact: true }).click();
  await hill.click();
  await expect(ways(page).first()).toBeVisible();
  await page.getByRole('button', { name: 'Somewhere else' }).click();
  await hill.click();
  await expect(ways(page).first()).toBeVisible();
});

test('mixing · the page changes from somewhere else: nothing of it is undone, and what is gone is no place', async ({
  page,
}) => {
  await open(page, 'This list');
  await expect(ways(page)).toHaveCount(4);
  await page.getByRole('button', { name: 'Another name' }).click();
  await expect(ways(page)).toHaveCount(4);
  await ways(page).first().click();
  await expect(steps(page)).toHaveText('1');
  await expect(sheet(page).getByText('Changed Elsewhere')).toBeVisible();
  await view(page, 'Pour').click();
  await page.getByRole('button', { name: 'Oak, waxed', exact: true }).click();
  await sheet(page).locator('[data-thing="t_hill0000"]').click();
  await expect(ways(page).first()).toBeVisible();
  await page.getByRole('button', { name: 'Without the hill' }).click();
  await expect(page.getByText('Whatever can take it')).toBeVisible();
});

test('mixing · one thing only from another page: its colours, and nothing else', async ({
  page,
}) => {
  await open(page, 'One thing');
  const colour = () => sheet(page).evaluate((one) => getComputedStyle(one).backgroundColor);
  const was = await colour();
  const words = await sheet(page).textContent();
  await page.getByRole('button', { name: 'Its colours' }).click();
  await expect.poll(colour).not.toBe(was);
  expect(await sheet(page).textContent()).toBe(words);
});

const card = (page: Page) => page.getByRole('tabpanel').getByRole('status').first();
const press = (page: Page, name: string) =>
  page.getByRole('tabpanel').getByRole('button', { name, exact: true }).click();
/** Draws until a card does something, or asks for something. */
async function drawn(page: Page, which: 'acts' | 'asks') {
  const keep = page.getByRole('button', { name: 'Keep it', exact: true });
  for (let n = 0; n < 45; n++) {
    await press(page, n ? 'Another card' : 'Draw a card');
    if ((await keep.isVisible()) === (which === 'acts')) return;
  }
  throw new Error('no such card in a whole pile');
}

test('mixing · a card does something at once, and nothing is kept before it is kept', async ({
  page,
}) => {
  await open(page, 'Cards');
  const was = await stands(page);
  await drawn(page, 'acts');
  const says = (await card(page).textContent()) ?? '';
  await expect(steps(page)).toHaveText('0');
  await press(page, 'Put it back');
  await expect.poll(() => stands(page)).toBe(was);
  await expect(page.getByRole('button', { name: 'Another card' })).toBeFocused();
  await press(page, 'Another card');
  await expect(card(page)).not.toHaveText(says);
  while (!(await page.getByRole('button', { name: 'Keep it' }).isVisible()))
    await press(page, 'Another card');
  await press(page, 'Keep it');
  await expect(steps(page)).toHaveText('1');
  await expect(page.getByTestId('mix-last')).toContainText('A card: “');
});

test('mixing · a card is swiped away for the next one, and leaves nothing behind with the drawer', async ({
  page,
}) => {
  await open(page, 'Cards');
  const was = await stands(page);
  await drawn(page, 'acts');
  await expect.poll(() => stands(page)).not.toBe(was);
  const says = (await card(page).textContent()) ?? '';
  await card(page).scrollIntoViewIfNeeded();
  const box = await card(page).boundingBox();
  if (!box) throw new Error('no card');
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 20, y, { steps: 3 });
  await page.mouse.up();
  await expect(card(page)).toHaveText(says);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 120, y, { steps: 5 });
  await page.mouse.up();
  await expect(card(page)).not.toHaveText(says);
  await view(page, 'One thing').click();
  await expect(steps(page)).toHaveText('0');
  await expect.poll(() => stands(page)).toBe(was);
});

test('mixing · a card that asks takes what is written and puts it on the page', async ({
  page,
}) => {
  await open(page, 'Cards');
  const field = page.getByRole('textbox', { name: /What they said|What it is/ });
  for (let n = 0; n < 45 && !(await field.isVisible()); n++)
    await press(page, n ? 'Another card' : 'Draw a card');
  await field.fill('The blue one, from my aunt');
  await page.getByRole('button', { name: 'Another name' }).click();
  await expect(field).toHaveValue('The blue one, from my aunt');
  await press(page, 'Put it on the page');
  await expect(steps(page)).toHaveText('1');
  await expect(sheet(page).getByText('The blue one, from my aunt')).toBeVisible();
});

test('mixing · every view fits a small phone with large text', async ({ page }) => {
  await open(page, 'Pour');
  await page.setViewportSize({ width: 320, height: 568 });
  // a small picture of a page shows a part of it, as a photograph would: what surrounds it is looked at here
  await page.addStyleTag({ content: 'button [aria-hidden] > [inert] { display: none }' });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  for (const name of ['Pour', 'This list', 'The page', 'One thing', 'Cards']) {
    await view(page, name).click();
    await expect(view(page, name)).toHaveAttribute('aria-selected', 'true');
    if (name !== 'Pour' && name !== 'Cards') await expect(ways(page).first()).toBeVisible();
    await expect.poll(() => layoutProblems(page), { message: name }).toEqual([]);
  }
  await drawn(page, 'acts');
  await expect.poll(() => layoutProblems(page), { message: 'a card' }).toEqual([]);
  await view(page, 'Pour').click();
  await page.getByRole('button', { name: /^Frames/ }).click();
  await expect(page.getByText('In your hand')).toBeVisible();
  await expect.poll(() => layoutProblems(page), { message: 'in the hand' }).toEqual([]);
  await page.getByRole('button', { name: 'The whole page' }).click();
  await ways(page).first().click();
  await expect.poll(() => layoutProblems(page), { message: 'its ways' }).toEqual([]);
});
