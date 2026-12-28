import { newId } from '@hrizzup/page';
import { type Page, test } from '@playwright/test';
import { newRunTrader } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { begin, expect, press } from '../support/studio.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';
import { keepPreviewToolbarOff } from '../support/watch.ts';
import { phone } from './phone.ts';

/**
 * Journey: one page, two links that show different things. Somebody publishes their page, makes a private link that begins with
 * nothing, switches one thing on, and closes the main link. A visitor without an account sees through each link what it shows and
 * nothing else. With a finger on a phone, against the real store; the page is the run's own account's and is taken off at the end.
 */
test.skip(
  () => ['production', 'staging'].includes(process.env.SCREEN_CHECK_ENVIRONMENT ?? ''),
  'It writes, and a check run writes only through its own preview',
);

/** A call of the studio, made by the page's own window. */
const ask = (page: Page, name: string, input: object) =>
  page.evaluate(
    async ([at, body]) => {
      const answer = await fetch(`/api/studio/${at}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: body as string,
      });
      return (await answer.json()) as Record<string, unknown>;
    },
    [name, JSON.stringify(input)],
  );

test('one page, two links that each show something else', async ({
  browser,
  playwright,
  baseURL,
  browserName,
}) => {
  const engine = browserName as Engine;
  const at = { ...phone, ...(baseURL ? { baseURL } : {}) };
  const keys = stagingKeys();
  // Without staging's keys, on a machine of our own, every browser is an account by itself.
  const mine = keys
    ? await (await newRunTrader(keys, playwright, baseURL, engine, 'share')).as.storageState()
    : { cookies: [], origins: [] };
  const owner = await browser.newContext({ ...at, storageState: mine });
  const guest = await browser.newContext({ ...at, storageState: signedOutState(engine) });
  // Vercel lays its own handle over a preview's page, and a finger would meet that instead of ours.
  await Promise.all([owner, guest].map(keepPreviewToolbarOff));
  const [page, visitor] = [await owner.newPage(), await guest.newPage()];

  const id = new URL(await begin(page, 'Radio Bench', true)).searchParams.get('page') ?? '';
  const name = `check_${newId('page').slice(2)}`;
  await page.goto(`/studio/publish?page=${id}`);
  await page.getByRole('textbox', { name: 'Your address' }).fill(name);
  await press(page.getByRole('button', { name: 'Publish', exact: true }), true);
  await expect(page.getByRole('heading', { name: 'It’s live' })).toBeVisible({ timeout: 40_000 });
  await visitor.goto(`/${name}`);
  await expect(visitor.getByText('My grandmother’s voice')).toBeVisible();

  // A link for friends that begins with nothing, and gets one thing.
  await press(page.getByRole('link', { name: 'Choose who sees what' }), true);
  await press(page.getByRole('button', { name: 'Make a link' }), true);
  const drawer = page.getByRole('dialog');
  await press(drawer.getByRole('button', { name: 'Friends' }), true);
  await press(drawer.locator('label').filter({ hasText: 'Nothing yet' }), true);
  await press(drawer.getByRole('button', { name: 'Make this link' }), true);
  await expect(page.getByRole('heading', { name: 'Friends' })).toBeVisible();
  await expect(page.getByText('Shows nothing yet')).toBeVisible();
  await press(page.getByText('As a list', { exact: true }), true);
  await press(page.getByRole('switch', { name: 'My grandmother’s voice' }).first(), true);
  await expect(page.getByRole('status').filter({ hasText: 'Changed for everybody' })).toBeVisible();

  const { links } = (await ask(page, 'links.list', { id })) as {
    links: { sort: string; address: string }[];
  };
  const friends = links.find((one) => one.sort === 'private')?.address ?? '';
  await visitor.goto(friends);
  await expect(visitor.getByText('My grandmother’s voice')).toBeVisible();
  await expect(visitor.getByText('Bring the one from the attic')).toHaveCount(0);
  expect(await visitor.content()).not.toContain('from the attic');

  // The main link closes; the one for friends goes on.
  await press(page.getByRole('button', { name: 'Your links' }), true);
  await press(page.getByRole('switch', { name: '“The main link” is open' }), true);
  await expect(async () => {
    expect((await visitor.goto(`/${name}`))?.status()).toBe(404);
  }).toPass({ timeout: 20_000 });
  expect((await visitor.goto(friends))?.status()).toBe(200);

  await ask(page, 'page.hide', { id, off: true });
  await Promise.all([owner.close(), guest.close()]);
});
