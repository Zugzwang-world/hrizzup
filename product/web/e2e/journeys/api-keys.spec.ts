import { readFile } from 'node:fs/promises';
import type { APIRequestContext } from '@playwright/test';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { call } from '../support/quiet-request.ts';
import { newRunTrader, runKey } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: bots' API keys (PLAN.md step 3.5a, its done-test; read-only since the reset of 19 December
 * 2026), over HTTP as a bot calls the API, on the pull request's preview (staging's database). A fresh
 * account of the run's own makes two read keys while signed in, and a key of any other kind (the
 * `trade` kind retired with the markets) is refused; a bot with a read key reads who it is, and no call
 * takes a trade any more; no key can make or revoke a key; a revoked key is refused within seconds while
 * the other still works. Each run on its own (CLAUDE.md, "How checks behave").
 *
 * It only calls the API and never opens a page, so it is tagged `@api-only` and runs once, in
 * Chromium; the journeys that open a page run in both browsers (support/api-only.ts).
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;

/** A bot: no session, only its key, sent as `Authorization: Bearer` (and Vercel's bypass on a preview). */
async function bot(
  playwright: { request: { newContext: (options: object) => Promise<APIRequestContext> } },
  baseURL: string | undefined,
  engine: Engine,
  key: string,
): Promise<APIRequestContext> {
  const signedOut = JSON.parse(await readFile(signedOutState(engine), 'utf8')) as object;
  return playwright.request.newContext({
    ...(baseURL ? { baseURL } : {}),
    storageState: signedOut,
    extraHTTPHeaders: { authorization: `Bearer ${key}` },
  });
}

describeApiOnly("bots' API keys", () => {
  test.skip(() => environment() === 'production', 'Keys work only on staging until launch');

  test('a read key reads who it is, no key makes a key, a revoked key is refused within seconds', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    test.setTimeout(180_000);
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const { as: person } = await newRunTrader(keys, playwright, baseURL, engine, 'keys');

    // Signed in, the person makes two read keys, each shown once; a key that would trade is refused.
    const madeFirst = await call(person, 'POST', '/api/v1/me/keys', {
      name: `Reader (run ${runKey()})`.slice(0, 60),
      scope: 'read',
    });
    expect(madeFirst.status, 'a read key is made').toBe(201);
    expect(madeFirst.headers['cache-control']).toBe('private, no-store');
    const firstKey = String(madeFirst.body.secret);
    expect(firstKey).toMatch(/^hz_demo_[A-Za-z0-9]{43}$/);
    const firstKeyId = (madeFirst.body.key as { id: string }).id;
    expect(madeFirst.body.key).toMatchObject({ scope: 'read' });
    const madeSecond = await call(person, 'POST', '/api/v1/me/keys', {
      name: `Second reader (run ${runKey()})`.slice(0, 60),
      scope: 'read',
    });
    expect(madeSecond.status, 'a second read key is made').toBe(201);
    const secondKey = String(madeSecond.body.secret);
    const secondKeyId = (madeSecond.body.key as { id: string }).id;
    const asTrade = await call(person, 'POST', '/api/v1/me/keys', {
      name: 'Would trade',
      scope: 'trade',
    });
    expect(asTrade.status, 'a key that trades is refused').toBe(400);
    const listed = await call(person, 'GET', '/api/v1/me/keys');
    expect(listed.status).toBe(200);
    const shown = (listed.body.keys as { shown: string; scope: string }[]).map((k) => k.shown);
    expect(shown.sort()).toEqual([firstKey.slice(0, 12), secondKey.slice(0, 12)].sort());
    for (const key of listed.body.keys as { scope: string }[]) expect(key.scope).toBe('read');
    for (const secret of [firstKey, secondKey]) {
      expect(JSON.stringify(listed.body), 'the list never shows a key itself').not.toContain(
        secret,
      );
    }

    // A bot with a read key reads who it is; the trades' address is gone.
    const reader = await bot(playwright, baseURL, engine, firstKey);
    const me = await call(reader, 'GET', '/api/v1/me');
    expect(me.status, 'a read key reads who it is').toBe(200);
    expect(me.body).toMatchObject({ signedInWith: 'api_key', email: null });
    const trade = await call(reader, 'POST', '/api/v1/trades', { amount: '10' });
    expect(trade.status, 'no call takes a trade any more').toBe(404);
    expect(trade.body).toMatchObject({ code: 'NOT_FOUND' });

    // No key makes or revokes a key.
    const keyMakesKey = await call(reader, 'POST', '/api/v1/me/keys', {
      name: 'Sneaky',
      scope: 'read',
    });
    expect(keyMakesKey.status, 'a key cannot make a key').toBe(403);
    const keyRevokes = await call(reader, 'POST', `/api/v1/me/keys/${secondKeyId}/revoke`);
    expect(keyRevokes.status, 'a key cannot revoke a key').toBe(403);

    // Revoked, the first key is refused within seconds; the second still works.
    const revoked = await call(person, 'POST', `/api/v1/me/keys/${firstKeyId}/revoke`);
    expect(revoked.status, 'the person revokes the first key').toBe(200);
    const revokedAt = Date.now();
    const afterRevoke = await call(reader, 'GET', '/api/v1/me');
    const seconds = (Date.now() - revokedAt) / 1000;
    expect(afterRevoke.status, 'a revoked key reads nothing').toBe(401);
    expect(seconds, 'refused within seconds').toBeLessThan(10);
    const other = await bot(playwright, baseURL, engine, secondKey);
    const still = await call(other, 'GET', '/api/v1/me');
    expect(still.status, 'the other key still reads').toBe(200);

    // The second goes too: the person's keys end revoked.
    expect((await call(person, 'POST', `/api/v1/me/keys/${secondKeyId}/revoke`)).status).toBe(200);
    expect((await call(person, 'GET', '/api/v1/me/keys')).body).toEqual({ keys: [] });
    await Promise.all([person.dispose(), reader.dispose(), other.dispose()]);
  });
});
