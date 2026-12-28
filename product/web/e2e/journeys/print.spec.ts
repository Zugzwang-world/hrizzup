import { expect, test } from '@playwright/test';

/**
 * Journey: what somebody prints, in Chromium and WebKit. The fullest page there can be and one with nothing but a name go through
 * every way a sheet can be laid out: nothing that is written falls off the paper, and no name shrinks to a dash.
 */
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  'Nothing is printed on production until launch',
);

const SHEETS = [
  { what: 'flyer', ways: 10, wide: 210 },
  { what: 'card', ways: 4, wide: 85 },
  { what: 'share', ways: 4, wide: 200 },
  { what: 'square', ways: 4, wide: 180 },
] as const;

for (const { what, ways, wide } of SHEETS) {
  test(`print · a ${what} keeps everything on its paper, however much there is to say`, async ({
    page,
  }) => {
    for (const of of ['fullest', 'emptiest']) {
      const seen = new Set<string>();
      for (let n = 0; n < ways; n += 1) {
        await page.goto(`/print/${what}?of=${of}&n=${n}`);
        await expect(page.locator('html[data-ready]')).toBeAttached();
        const sheet = page.locator('[data-way]').first();
        seen.add((await sheet.getAttribute('data-way')) ?? '');
        await expect(page.locator('[data-over]'), `${of}, ${n}`).toHaveCount(0);
        // The largest letters on it, in millimetres. Six points, 2.1 mm, is the smallest a print shop takes.
        const largest = await sheet.evaluate(
          (paper, across) =>
            Math.max(
              ...[...paper.querySelectorAll('p, text')].map((words) =>
                Number.parseFloat(getComputedStyle(words).fontSize),
              ),
            ) /
            (paper.clientWidth / across),
          wide,
        );
        expect(largest, `${of}, ${n}`).toBeGreaterThan(what === 'card' ? 2.1 : 5);
      }
      if (of === 'fullest') expect(seen.size).toBe(ways);
    }
  });
}

test('print · the card for somebody you have just met opens another place than your page', async ({
  page,
}) => {
  const code = async (more: string) => {
    await page.goto(`/print/card?of=mika${more}`);
    return page.locator('[data-what="card"] svg path').last().getAttribute('d');
  };
  const own = await code('');
  expect(own).toBeTruthy();
  expect(await code('&meet=1')).not.toBe(own);
});

test('print · another one, and the one before, on the screen where a sheet is chosen', async ({
  page,
}) => {
  await page.goto('/print?of=mika');
  await expect(page.getByText('an example. Nobody real.')).toBeVisible();
  const way = () => page.locator('[data-way]').first().getAttribute('data-way');
  const first = await way();
  const before = page.getByRole('button', { name: 'The one before' });
  await expect(async () => {
    if (await before.isDisabled()) await page.getByRole('button', { name: 'Another one' }).click();
    await expect(before).toBeEnabled({ timeout: 500 });
  }).toPass();
  expect(await way()).not.toBe(first);
  await before.click();
  await expect(before).toBeDisabled();
  expect(await way()).toBe(first);
});
