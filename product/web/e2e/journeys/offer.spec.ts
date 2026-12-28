import { expect, test } from '@playwright/test';
import { layoutProblems } from '../layout.ts';
import { phone } from './phone.ts';

/**
 * Journey: "Let others use this", on a phone, in Chromium and WebKit. The builder's calls answer from here, so a check run offers
 * nothing to anybody.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  'Production shows the holding page until launch',
);

const own = {
  v: 2,
  kind: 'person',
  name: 'Mira',
  line: 'I repair clocks.',
  facts: {},
  lists: [],
  look: {
    ground: { sort: 'photo', file: 'f_behind' },
    colours: ['#11151f', '#20242d', '#f9e0c5', '#d8443c', '#f2a33a'],
    light: 'night',
    letters: { way: 'plain', set: 'plain' },
    hand: 'plain',
    text: 'serif',
    tie: 'bare',
    dials: { night: 50, messy: 50, loud: 50, worn: 50 },
  },
  rooms: [],
  bands: [],
  things: [],
  open: false,
};
const listed = (id: string, name: string, sort: string, touched: string) => ({
  ...{ id, name, sort, touched, kind: 'person', rev: 1, address: null },
});

test('offering · how a page looks goes along, its words stay, and then it waits', async ({
  page,
}) => {
  const offered: unknown[] = [];
  await page.route('**/api/studio/*', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
    const input = route.request().postDataJSON();
    if (name === 'market.offer') offered.push(input);
    const answers: Record<string, unknown> = {
      'page.mine': {
        ok: true,
        pages: [
          listed('p_gift00000000', 'For Hana', 'gift', '2026-12-28T10:00:00Z'),
          listed('p_mira00000000', 'Mira', 'mine', '2026-12-27T10:00:00Z'),
        ],
      },
      'page.get': { ok: true, id: input.id, rev: 1, page: own, steps: [], files: {}, stills: {} },
      'market.offer':
        offered.length === 1
          ? { ok: false, why: 'busy', says: 'Too much at once. Try again in a moment.' }
          : { ok: true, slug: 'red-hands' },
    };
    await route.fulfill({ json: answers[name] });
  });
  await page.goto('/market/give');

  // What others get says nothing of hers, and the photo behind her page is named as staying.
  await expect(page.getByText('This is what others get')).toBeVisible();
  await expect(page.getByText('Your name here')).toBeVisible();
  await expect(page.getByText('I repair clocks.')).toHaveCount(0);
  await expect(page.getByText('The photo behind your page is yours too')).toBeVisible();
  await expect(page.getByText('Whoever takes it sees that it came from Mira.')).toBeVisible();
  for (const width of [320, 768, 1024, 1440, 1920, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => layoutProblems(page), { message: `${width} wide` }).toEqual([]);
  }

  const send = page.getByRole('button', { name: 'Let others use it' });
  const name = page.getByRole('textbox', { name: 'What is it called?' });
  await send.click();
  await expect(page.getByText('It needs a name, so somebody can find it.')).toBeVisible();
  await expect(name).toBeFocused();
  expect(offered).toEqual([]);

  // A refusal says why, and nothing that was written is gone.
  await name.fill('Red hands on a night sky');
  await send.click();
  await expect(page.getByRole('alert').filter({ hasText: 'Too much at once.' })).toBeVisible();
  await expect(name).toHaveValue('Red hands on a night sky');
  await send.click();
  await expect(page.getByRole('heading', { name: 'Thank you' })).toBeFocused();
  expect(offered.at(-1)).toEqual({
    id: 'p_mira00000000',
    sort: 'look',
    name: 'Red hands on a night sky',
    says: '',
  });
});

test('offering · without a page of one’s own, it begins with making one', async ({ page }) => {
  await page.route('**/api/studio/page.mine', (route) =>
    route.fulfill({ json: { ok: true, pages: [] } }),
  );
  await page.goto('/market/give');
  await expect(
    page.getByRole('heading', { name: 'There is no page of yours here yet' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Make my page' })).toHaveAttribute('href', '/start');
});

test('offering · of several pages the one tapped last, whichever comes first', async ({ page }) => {
  let late: () => void = () => undefined;
  const wait = new Promise<void>((come) => {
    late = come;
  });
  await page.route('**/api/studio/page.mine', (route) =>
    route.fulfill({
      json: {
        ok: true,
        pages: [
          listed('p_mira00000000', 'Mira', 'mine', '2026-12-27T10:00:00Z'),
          listed('p_clock0000000', 'The clock room', 'mine', '2026-12-26T10:00:00Z'),
        ],
      },
    }),
  );
  await page.route('**/api/studio/page.get', async (route) => {
    const { id } = route.request().postDataJSON();
    if (id === 'p_mira00000000') await wait;
    const name = id === 'p_mira00000000' ? 'Mira' : 'The clock room';
    await route.fulfill({
      json: { ok: true, id, rev: 1, page: { ...own, name }, steps: [], files: {}, stills: {} },
    });
  });
  await page.goto('/market/give');
  await page.getByRole('radio', { name: 'The clock room' }).check();
  const came = page.getByText('Whoever takes it sees that it came from The clock room.');
  await expect(came).toBeVisible();
  await page.getByRole('textbox', { name: 'What is it called?' }).fill('Brass');
  const answered = page.waitForResponse('**/api/studio/page.get');
  late();
  await answered;
  await expect(came).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'What is it called?' })).toHaveValue('Brass');
});
