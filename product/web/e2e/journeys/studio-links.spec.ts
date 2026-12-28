import { emptyPage, newId, type Page } from '@hrizzup/page';
import type { APIRequestContext } from '@playwright/test';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { everyByte, SETTLED_MS } from '../support/every-byte.ts';
import { call, quiet } from '../support/quiet-request.ts';
import { newRunTrader } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: configurable links, on every pull request's preview, with the real database (docs/design/studio-links.md, section 5). A page
 * with a hundred things is published, and what its links hide is looked for in every byte of every address (`every-byte.ts`). A thing
 * switched off is gone for visitors within three seconds, on the page itself and behind a private link. Each page is the run's own
 * account's, and is taken off its address at the end.
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;
const newName = () => `check_${newId('page').slice(2)}`;

const owner = (as: APIRequestContext) => async (name: string, input: object) => {
  const { status, body } = await call(as, 'POST', `/api/studio/${name}`, input);
  expect(status, name).toBe(200);
  expect(body, name).toMatchObject({ ok: true });
  return body;
};

describeApiOnly('what a link shows', () => {
  test.skip(
    () => environment() === 'production',
    "The builder doesn't exist on production until launch",
  );
  // Writes: a check run owns what it changes and writes only through its own preview (CLAUDE.md, "How checks behave").
  test.skip(() => environment() === 'staging', 'It writes, so the checks run it on previews');

  test('is all that leaves the server, in every byte of every address', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const at = { ...(baseURL ? { baseURL } : {}), storageState: signedOutState(engine) };
    const visitor = await playwright.request.newContext(at);
    const { as, email } = await newRunTrader(keys, playwright, baseURL, engine, 'links');
    const seed = Date.now() % 1_000_000;

    const { wrong, answers, found, id } = await everyByte(
      {
        owner: owner(as),
        async get(path, { method = 'GET', headers = {}, body } = {}) {
          const response = await quiet(visitor).fetch(path, {
            method,
            headers,
            maxRedirects: 0,
            ...(body === undefined ? {} : { data: body }),
          });
          const got = { status: response.status(), headers: response.headers() };
          return { ...got, body: await response.text() };
        },
        settle: () => new Promise((resolve) => setTimeout(resolve, SETTLED_MS)),
      },
      newName(),
      seed,
      [email],
    );
    expect(wrong, `seed ${seed}`).toEqual([]);
    expect(answers).toBeGreaterThan(250);
    expect(found).toBeGreaterThan(100);
    await owner(as)('page.hide', { id, off: true });
    await Promise.all([visitor, as].map((context) => context.dispose()));
  });

  test('is gone for visitors within three seconds of being switched off', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const at = { ...(baseURL ? { baseURL } : {}), storageState: signedOutState(engine) };
    const visitor = await playwright.request.newContext(at);
    const { as } = await newRunTrader(keys, playwright, baseURL, engine, 'links');
    const ask = owner(as);

    const thing = { id: newId('thing'), band: 'b_front000', is: 'own/words', ver: 1, look: {} };
    const page: Page = {
      ...emptyPage('person', 'Check run'),
      bands: [{ id: 'b_front000', room: '', way: 'one' }],
      things: [
        { ...thing, fill: { text: 'Always here' } },
        { ...thing, id: 't_switched', fill: { text: 'Now and then' } },
      ],
    };
    const { id } = (await ask('page.start', { page })) as { id: string };
    const name = newName();
    await ask('page.publish', { id, name });
    const { links } = (await ask('links.list', { id })) as { links: { id: string }[] };
    const show = page.things.map((one) => one.id);
    const { link } = (await ask('links.make', { id, name: 'Some', show, hide: [] })) as {
      link: { id: string; code: string };
    };

    const text = async (path: string) => (await quiet(visitor).get(path)).text();
    const addresses = [
      [`/${name}`, links[0]?.id ?? ''],
      [`/link/${link.code}`, link.id],
    ] as const;
    for (const [path, which] of addresses) {
      for (const turn of [1, 2, 3]) {
        await expect.poll(() => text(path), { timeout: 3000 }).toContain('Now and then');
        await ask('links.set', { id, link: which, hide: ['t_switched'] });
        await expect
          .poll(() => text(path), { timeout: 3000, message: `${path}, turn ${turn}` })
          .not.toContain('Now and then');
        expect(await text(path)).toContain('Always here');
        await ask('links.set', { id, link: which, show: ['t_switched'] });
      }
    }
    // The same page with a query nobody asked for before keeps the same promise.
    await ask('links.set', { id, link: links[0]?.id ?? '', hide: ['t_switched'] });
    for (const query of ['?from=a_friend', '?from=another']) {
      await expect
        .poll(() => text(`/${name}${query}`), { timeout: SETTLED_MS, message: query })
        .not.toContain('Now and then');
    }
    // However many come at once, and however long after: the old copy isn't kept for any of them.
    const crowd = ['', '?a=1', '?b=2', '?c=3', '?d=4', '?e=5'];
    for (const hide of [false, true]) {
      const which = hide ? { hide: ['t_switched'] } : { show: ['t_switched'] };
      await ask('links.set', { id, link: links[0]?.id ?? '', ...which });
      await new Promise((resolve) => setTimeout(resolve, 2 * SETTLED_MS));
      const seen = await Promise.all(crowd.map((query) => text(`/${name}${query}`)));
      expect(seen.map((one) => one.includes('Now and then'))).toEqual(crowd.map(() => !hide));
    }
    await ask('links.set', { id, link: link.id, off: true });
    expect(await text(`/link/${link.code}`)).not.toContain('Always here');
    await ask('page.hide', { id, off: true });
    await expect
      .poll(async () => (await quiet(visitor).get(`/${name}`)).status(), { timeout: 3000 })
      .toBe(404);
    await Promise.all([visitor, as].map((context) => context.dispose()));
  });
});
