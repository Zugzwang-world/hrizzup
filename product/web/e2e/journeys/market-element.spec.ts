import { expect, test } from '@playwright/test';
import { quietRoute } from '../support/quiet-request.ts';
import { phone } from './phone.ts';

/** Journey: somebody with a page of their own looks at one thing in the marketplace, and sees it with their own words in it. */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  'Production shows the holding page until launch',
);

const page = {
  v: 2,
  kind: 'person',
  name: 'Wilhelmina',
  line: 'I mend chairs',
  facts: {},
  lists: [
    {
      id: 'l_bench',
      name: 'What I make',
      items: ['Kitchen chair', 'Milking stool', 'Garden bench'].map((name, at) => ({
        id: `i_${at}`,
        name,
      })),
    },
  ],
  look: {
    ground: { colour: '#ffffff' },
    colours: ['#ffffff', '#ffffff', '#111111', '#111111', '#666666'],
    light: true,
  },
  rooms: [],
  bands: [],
  things: [],
  open: false,
};

test('the marketplace · one thing runs, with the words of whoever looks at it', async ({
  page: tab,
}) => {
  // The builder's calls answer from here: a check run leaves no page of its own behind.
  const sent: string[] = [];
  await tab.route('**/api/studio/*', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').at(-1) ?? '';
    sent.push(name);
    const mine = { id: 'p_mine0000000000', sort: 'mine', touched: '2026-12-28T10:00:00Z' };
    const answers: Record<string, unknown> = {
      'page.mine': { ok: true, pages: [mine] },
      'page.get': { ok: true, id: mine.id, page, rev: 0, steps: [], files: {}, stills: {} },
    };
    await route.fulfill({ json: answers[name] });
  });
  // A preview stands behind Vercel's login, and no cookie leaves a sealed frame (docs/design/embed.md): the element's own files are
  // fetched for it, from the same address, by the browser's context, which has the cookie.
  await tab.route('**/embed/**', async (route) => {
    const answer = await quietRoute(route).fetch();
    // The body's length and encoding are no longer the server's.
    const {
      'content-length': _length,
      'content-encoding': _encoding,
      ...headers
    } = answer.headers();
    await route.fulfill({ status: answer.status(), headers, body: await answer.body() });
  });
  await tab.goto('/market/element/take-one');
  await expect(tab.getByRole('button', { name: 'Put it on my page' })).toBeInViewport();
  // Somebody scrolls: Safari's engine has no wheel on a phone.
  await tab.evaluate(() => window.scrollBy(0, 40));
  // A small element takes new words by starting a fresh frame behind the one that shows, so for a moment there are two. The one that
  // shows is marked, and the newest is last.
  const thing = tab.locator('[data-is="small/take-one"] iframe[data-on]').last().contentFrame();
  await expect(thing.getByText('Kitchen chair').first()).toBeAttached({ timeout: 15_000 });
  // Looking puts nothing anywhere.
  expect(sent).toEqual(['page.mine', 'page.get']);
  // The element may still be asking for a file.
  await tab.unrouteAll({ behavior: 'ignoreErrors' });
});
