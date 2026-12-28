import { emptyPage, newId, type Op } from '@hrizzup/page';
import type { APIRequestContext } from '@playwright/test';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { call } from '../support/quiet-request.ts';
import { newRunTrader } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: a page in the builder, over HTTP as a browser calls it, on every pull request's preview (docs/design/studio-database.md).
 * What `lib/studio/*.test.ts` show on a database on this machine, this shows on the real thing: through the pooler, with a real
 * sign-in. Somebody begins without signing in, changes the page, signs in there and finds it on another machine of theirs; nobody
 * else can open it. The page is an empty one of the run's own; the draft goes with the run's account.
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;
const DRAFT_COOKIE = 'hz_draft';

type Body = Record<string, unknown>;
const ask = async (as: APIRequestContext, name: string, input: Body): Promise<Body> => {
  const { status, body } = await call(as, 'POST', `/api/studio/${name}`, input);
  expect(status, name).toBe(200);
  return body;
};
const named = (to: string) => {
  const op: Op = { do: 'set', at: 'name', to };
  return { ref: newId('step'), says: 'Changed the name', ops: [op] };
};

describeApiOnly('a page in the builder', () => {
  test.skip(
    () => environment() === 'production',
    "The builder doesn't exist on production until launch",
  );
  // Writes: a check run owns what it changes and writes only through its own preview (CLAUDE.md, "How checks behave").
  test.skip(() => environment() === 'staging', 'It writes, so the checks run it on previews');

  test('is kept, changed from two machines at once, and found again after signing in', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const at = baseURL ? { baseURL } : {};
    const visitor = () =>
      playwright.request.newContext({ ...at, storageState: signedOutState(engine) });
    const browser = await visitor();

    const started = await ask(browser, 'page.start', { page: emptyPage('person', 'Check run') });
    expect(started).toMatchObject({ ok: true, rev: 0 });
    const id = String(started.id);
    const first = named('First');
    const added = await ask(browser, 'steps.add', { id, base: 0, steps: [first] });
    expect(added).toMatchObject({ ok: true, rev: 1, refused: [] });
    // Sent again, as when the answer was lost, it is not done twice.
    expect(await ask(browser, 'steps.add', { id, base: 0, steps: [first] })).toMatchObject({
      ok: true,
      rev: 1,
    });
    const stranger = await visitor();
    expect(await ask(stranger, 'page.get', { id })).toMatchObject({ ok: false, why: 'not-yours' });

    // The same browser once its person has signed in, and another machine of theirs.
    const { as: phone } = await newRunTrader(keys, playwright, baseURL, engine, 'studio');
    const signedIn = await phone.storageState();
    const draft = (await browser.storageState()).cookies.filter((one) => one.name === DRAFT_COOKIE);
    expect(draft).toHaveLength(1);
    const computer = await playwright.request.newContext({
      ...at,
      storageState: { ...signedIn, cookies: [...signedIn.cookies, ...draft] },
    });
    expect(await ask(phone, 'page.get', { id })).toMatchObject({ ok: false, why: 'not-yours' });
    expect((await ask(computer, 'page.mine', {})).pages).toMatchObject([
      { id, name: 'First', rev: 1, claimed: true },
    ]);
    expect(await ask(phone, 'page.get', { id })).toMatchObject({ ok: true, rev: 1, claimed: true });

    const both = await Promise.all([
      ask(computer, 'steps.add', { id, base: 1, steps: [named('From the computer')] }),
      ask(phone, 'steps.add', { id, base: 1, steps: [named('From the phone')] }),
    ]);
    expect(both.map((one) => one.ok)).toEqual([true, true]);
    const seen = { id, rev: 1, screen: 's_checkrun0' };
    const [one, other] = await Promise.all([
      ask(computer, 'steps.since', seen),
      ask(phone, 'page.get', { id }),
    ]);
    expect(one).toMatchObject({ ok: true, rev: 3, steps: [{ n: 2 }, { n: 3 }] });
    const { page } = other as { page: { name: string } };
    const undone = await ask(phone, 'steps.undo', { id, base: 3, n: 3 });
    expect(undone).toMatchObject({ ok: true, rev: 4 });
    const after = (await ask(computer, 'page.get', { id })) as { page: { name: string } };
    expect(new Set([page.name, after.page.name])).toEqual(
      new Set(['From the computer', 'From the phone']),
    );
    expect(await ask(computer, 'steps.list', { id })).toMatchObject({ ok: true, oldest: 1 });

    await Promise.all([browser, stranger, phone, computer].map((context) => context.dispose()));
  });
});
