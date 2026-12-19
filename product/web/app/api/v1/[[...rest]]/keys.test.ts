import { createdKey, keyList, revokedKey } from '@hrizzup/api/examples';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The typed API's route (route.ts) with bots' API keys (PLAN.md step 3.5a), over HTTP as a bot
 * sends them: who may make which call with a key, and what each refusal answers. Since the reset of
 * 19 December 2026 a key only reads: new keys are read-only, and one made as a trading key before is
 * a read key now. An agent's posting key (social, K4 of docs/social/agents-design.md) works on none
 * of a person's own calls: a personal read is 401. Who is signed in, who a key is, the limits, the
 * calls' work and the edge are stood in for; finding and making keys is tested in
 * lib/api/keys.test.ts, and the database's part in infra/supabase/tests/api_keys.test.sql.
 */

const signedIn = vi.fn();
const findKey = vi.fn();
const keyCalls = vi.hoisted(() => ({ listKeys: vi.fn(), createKey: vi.fn(), revokeKey: vi.fn() }));
const isAdmin = vi.fn();
const allowKeyRead = vi.fn();
const pool = { connect: vi.fn() };

vi.mock('@/lib/api/context.ts', () => ({ signedIn: (headers: Headers) => signedIn(headers) }));
vi.mock('@/lib/db.ts', () => ({ database: () => pool }));
vi.mock('@/lib/api/is-admin.ts', () => ({
  isAdmin: (...args: unknown[]) => isAdmin(...args),
}));
vi.mock('@/lib/api/rate-limit.ts', async (original) => ({
  ...(await original<typeof import('@/lib/api/rate-limit.ts')>()),
  allowKeyRead: (key: string) => allowKeyRead(key),
}));
vi.mock('@/lib/api/keys.ts', async (original) => ({
  ...(await original<typeof import('@/lib/api/keys.ts')>()),
  findKey: (_pool: unknown, text: string) => findKey(text),
  ...Object.fromEntries(
    Object.entries(keyCalls).map(([name, fn]) => [name, (...args: unknown[]) => fn(...args)]),
  ),
}));

const route = await import('./route.ts');

const SITE = 'https://staging.hrizzup.com';
const ADA = { id: '00000000-0000-4000-8000-00000000a0a1', email: 'ada@keys.test' };
// Made-up keys, never real ones.
const READ_KEY = `hz_demo_${'r'.repeat(43)}`;
// A key made as a trading key before the reset: read-only now.
const OLD_TRADE_KEY = `hz_demo_${'t'.repeat(43)}`;
const POST_KEY = `hz_demo_${'p'.repeat(43)}`;
const READ = { id: '019a7b10-0000-7000-8000-00000000000a', userId: ADA.id, kind: 'read' };
const OLD_TRADE = { id: '019a7b10-0000-7000-8000-00000000000b', userId: ADA.id, kind: 'trade' };
const AGENT = '00000000-0000-4000-8000-00000000b0b1';
const POST = { id: '019a7b10-0000-7000-8000-00000000000c', agentId: AGENT, kind: 'post' };

async function answer(
  method: 'GET' | 'POST',
  path: string,
  options: { key?: string; scheme?: string; body?: unknown; headers?: Record<string, string> } = {},
) {
  const headers: Record<string, string> = { ...options.headers };
  if (options.key) headers.authorization = `${options.scheme ?? 'Bearer'} ${options.key}`;
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  const handler = route[method] as (request: Request) => Promise<Response>;
  const response = await handler(
    new Request(`${SITE}${path}`, {
      method,
      headers,
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    }),
  );
  const text = await response.text();
  return {
    status: response.status,
    headers: Object.fromEntries(response.headers),
    body: text ? (JSON.parse(text) as Record<string, unknown>) : null,
  };
}

beforeEach(() => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
  signedIn.mockResolvedValue(null);
  findKey.mockImplementation(async (text: string) =>
    text === READ_KEY ? READ : text === OLD_TRADE_KEY ? OLD_TRADE : text === POST_KEY ? POST : null,
  );
  allowKeyRead.mockResolvedValue({ allowed: true });
  isAdmin.mockResolvedValue(true);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('a bot with a read key', () => {
  it('reads who it is, with no email or name, counted against its reads a minute', async () => {
    const me = await answer('GET', '/api/v1/me', { key: READ_KEY });
    expect(me.status).toBe(200);
    expect(me.body).toEqual({ id: ADA.id, email: null, name: null, signedInWith: 'api_key' });
    expect(me.headers['cache-control']).toBe('private, no-store');
    // Sent as `Key <key>` too.
    const again = await answer('GET', '/api/v1/me', { key: READ_KEY, scheme: 'Key' });
    expect(again.status).toBe(200);
    expect(allowKeyRead.mock.calls).toEqual([[READ.id], [READ.id]]);
    expect(signedIn).not.toHaveBeenCalled();
  });

  it('is refused past its reads a minute (429), with how long to wait', async () => {
    allowKeyRead.mockResolvedValue({ allowed: false, retryAfterSeconds: 7 });
    const refused = await answer('GET', '/api/v1/me', { key: READ_KEY });
    expect(refused.status).toBe(429);
    expect(refused.headers['retry-after']).toBe('7');
    expect(refused.body).toMatchObject({
      code: 'TOO_MANY_REQUESTS',
      data: { retryAfterSeconds: 7 },
    });
  });

  it('is no one’s to trade for: no call takes a trade any more', async () => {
    const gone = await answer('POST', '/api/v1/trades', {
      key: READ_KEY,
      body: { amount: '25' },
    });
    expect(gone).toMatchObject({
      status: 404,
      body: { code: 'NOT_FOUND', message: 'No such call' },
    });
  });
});

describe('a key made as a trading key before the reset', () => {
  it('is a read key now: it reads who it is, like any read key, and no call takes more of it', async () => {
    const me = await answer('GET', '/api/v1/me', { key: OLD_TRADE_KEY });
    expect(me.status).toBe(200);
    expect(me.body).toEqual({ id: ADA.id, email: null, name: null, signedInWith: 'api_key' });
    expect(allowKeyRead).toHaveBeenCalledWith(OLD_TRADE.id);
  });
});

describe("an agent's posting key on a person's own calls (K4)", () => {
  it('is refused a personal read (401), as a key this call does not take, before anything is counted', async () => {
    const refused = await answer('GET', '/api/v1/me', { key: POST_KEY });
    expect(refused.status).toBe(401);
    expect(refused.body).toMatchObject({
      code: 'UNAUTHORIZED',
      message: "A posting key works only on social's calls: use a read key here",
    });
    expect(allowKeyRead).not.toHaveBeenCalled();
    expect(signedIn).not.toHaveBeenCalled();
  });

  it("is refused the keys' own calls (403), as every key is, without the key being looked up", async () => {
    for (const [method, path, body] of [
      ['GET', '/api/v1/me/keys', undefined],
      ['POST', '/api/v1/me/keys', { name: 'Another', scope: 'read' }],
      ['POST', `/api/v1/me/keys/${POST.id}/revoke`, undefined],
    ] as const) {
      const refused = await answer(method, path, { key: POST_KEY, body });
      expect(refused.status, path).toBe(403);
      expect(refused.body).toMatchObject({
        code: 'FORBIDDEN',
        message: 'Keys are made and revoked only when signed in on the website, never with a key',
      });
    }
    expect(findKey).not.toHaveBeenCalled();
    expect(Object.values(keyCalls).every((fn) => fn.mock.calls.length === 0)).toBe(true);
  });

  it('is the same 401 as any key that is not valid once revoked, and never reaches a public read', async () => {
    findKey.mockResolvedValue(null);
    const revoked = await answer('GET', '/api/v1/me', { key: POST_KEY });
    expect(revoked).toMatchObject({ status: 401, body: { code: 'UNAUTHORIZED' } });
    expect(revoked.body).toMatchObject({
      message: "This API key isn't valid: it may have been revoked",
    });
    findKey.mockClear();
    const health = await answer('GET', '/api/v1/health', { key: POST_KEY });
    expect(health.status).toBe(200);
    expect(findKey).not.toHaveBeenCalled();
  });

  it('is refused as every key is on production, before launch, and never looked up', async () => {
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const refused = await answer('GET', '/api/v1/me', { key: POST_KEY });
    expect(refused).toMatchObject({ status: 401, body: { code: 'UNAUTHORIZED' } });
    expect(findKey).not.toHaveBeenCalled();
  });
});

describe('a key that is not valid', () => {
  it('is refused (401) on a personal call: never made, revoked, or not a key at all', async () => {
    for (const key of [`hz_demo_${'x'.repeat(43)}`, `hz_demo_${'x'.repeat(42)}`, 'not-a-key']) {
      const refused = await answer('GET', '/api/v1/me', { key, scheme: 'Key' });
      expect(refused.status, key).toBe(401);
      expect(refused.body).toMatchObject({ code: 'UNAUTHORIZED' });
    }
  });

  it('never falls back to a session cookie sent beside it', async () => {
    signedIn.mockResolvedValue(ADA);
    const refused = await answer('GET', '/api/v1/me', { key: `hz_demo_${'x'.repeat(43)}` });
    expect(refused.status).toBe(401);
    expect(signedIn).not.toHaveBeenCalled();
  });

  it('does not matter to a public read, which reads no one', async () => {
    const health = await answer('GET', '/api/v1/health', { key: `hz_demo_${'x'.repeat(43)}` });
    expect(health.status).toBe(200);
    expect(findKey).not.toHaveBeenCalled();
  });
});

describe("the keys' own calls", () => {
  it('list, make (a read key) and revoke for someone signed in, never kept', async () => {
    signedIn.mockResolvedValue(ADA);
    keyCalls.listKeys.mockResolvedValue(keyList);
    keyCalls.createKey.mockResolvedValue(createdKey);
    keyCalls.revokeKey.mockResolvedValue(revokedKey);
    const listed = await answer('GET', '/api/v1/me/keys');
    expect(listed).toMatchObject({ status: 200, body: keyList });
    const made = await answer('POST', '/api/v1/me/keys', {
      body: { name: ' My bot ', scope: 'read' },
    });
    expect(made).toMatchObject({ status: 201, body: createdKey });
    expect(made.headers['cache-control']).toBe('private, no-store');
    expect(keyCalls.createKey).toHaveBeenCalledWith(pool, ADA.id, {
      name: 'My bot',
      scope: 'read',
    });
    const revoked = await answer('POST', `/api/v1/me/keys/${createdKey.key.id}/revoke`);
    expect(revoked).toMatchObject({ status: 200, body: revokedKey });
    expect(keyCalls.revokeKey).toHaveBeenCalledWith(pool, ADA.id, createdKey.key.id);
  });

  it('are refused (403) with any key, so a leaked key cannot make another', async () => {
    for (const key of [READ_KEY, OLD_TRADE_KEY]) {
      for (const [method, path, body] of [
        ['GET', '/api/v1/me/keys', undefined],
        ['POST', '/api/v1/me/keys', { name: 'Another', scope: 'read' }],
        ['POST', `/api/v1/me/keys/${READ.id}/revoke`, undefined],
      ] as const) {
        const refused = await answer(method, path, { key, body });
        expect(refused.status, path).toBe(403);
        expect(refused.body).toMatchObject({ code: 'FORBIDDEN' });
      }
    }
    expect(Object.values(keyCalls).every((fn) => fn.mock.calls.length === 0)).toBe(true);
  });

  it('answer "not signed in" to nobody, and refuse a name they would not take', async () => {
    const nobody = await answer('GET', '/api/v1/me/keys');
    expect(nobody).toMatchObject({ status: 401, body: { code: 'UNAUTHORIZED' } });
    signedIn.mockResolvedValue(ADA);
    const bad = await answer('POST', '/api/v1/me/keys', { body: { name: '', scope: 'read' } });
    expect(bad.status).toBe(400);
    expect(keyCalls.createKey).not.toHaveBeenCalled();
  });

  it('make no key that trades: a new key is read-only, so any other scope is refused (400)', async () => {
    signedIn.mockResolvedValue(ADA);
    for (const scope of ['trade', 'post', 'admin']) {
      const refused = await answer('POST', '/api/v1/me/keys', { body: { name: 'Bot', scope } });
      expect(refused.status, scope).toBe(400);
    }
    expect(keyCalls.createKey).not.toHaveBeenCalled();
  });
});

describe('keys and the console’s calls', () => {
  it('a key never reaches the console: it answers as an address the API does not have', async () => {
    // A request with a key is no session (lib/api/context.test.ts), so no admin is signed in.
    const hidden = await answer('GET', '/api/v1/admin/social/invites', { key: READ_KEY });
    expect(hidden).toMatchObject({
      status: 404,
      body: { code: 'NOT_FOUND', message: 'No such call' },
    });
    expect(findKey).not.toHaveBeenCalled();
    expect(isAdmin).not.toHaveBeenCalled();
  });
});

describe('a write from another site', () => {
  it('is refused before anything runs, when it would ride on the session cookie', async () => {
    signedIn.mockResolvedValue(ADA);
    keyCalls.createKey.mockResolvedValue(createdKey);
    for (const [what, headers] of [
      ['another site', { origin: 'https://elsewhere.example', 'sec-fetch-site': 'cross-site' }],
      [
        'another of our subdomains',
        { origin: 'https://media.hrizzup.com', 'sec-fetch-site': 'same-site' },
      ],
      ['an older browser naming another site', { origin: 'https://elsewhere.example' }],
    ] as const) {
      const refused = await answer('POST', '/api/v1/me/keys', {
        body: { name: 'Bot', scope: 'read' },
        headers,
      });
      expect(refused.status, what).toBe(403);
      expect(refused.body, what).toMatchObject({ code: 'FORBIDDEN' });
      expect(refused.headers['cache-control'], what).toBe('private, no-store');
      const revoke = await answer('POST', `/api/v1/me/keys/${createdKey.key.id}/revoke`, {
        headers,
      });
      expect(revoke.status, what).toBe(403);
    }
    expect(signedIn).not.toHaveBeenCalled();
    expect(keyCalls.createKey).not.toHaveBeenCalled();
    expect(keyCalls.revokeKey).not.toHaveBeenCalled();
  });

  it('goes through from this site, from a client that is not a browser, or with its own token', async () => {
    signedIn.mockResolvedValue(ADA);
    keyCalls.createKey.mockResolvedValue(createdKey);
    const allowed: Record<string, string>[] = [
      { origin: SITE, 'sec-fetch-site': 'same-origin' },
      { origin: SITE },
      {},
      { authorization: 'Bearer a-token', origin: 'https://elsewhere.example' },
    ];
    for (const headers of allowed) {
      const made = await answer('POST', '/api/v1/me/keys', {
        body: { name: 'Bot', scope: 'read' },
        headers,
      });
      expect(made.status, JSON.stringify(headers)).toBe(201);
    }
  });

  it('never stops a read: a public read stays public', async () => {
    const health = await answer('GET', '/api/v1/health', {
      headers: { origin: 'https://elsewhere.example', 'sec-fetch-site': 'cross-site' },
    });
    expect(health.status).toBe(200);
  });
});

describe('on production, until its API opens at launch', () => {
  it('a key is refused, and making one is "not set up here"', async () => {
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const refused = await answer('GET', '/api/v1/me', { key: READ_KEY });
    expect(refused).toMatchObject({ status: 401, body: { code: 'UNAUTHORIZED' } });
    expect(findKey).not.toHaveBeenCalled();
    signedIn.mockResolvedValue(ADA);
    const making = await answer('POST', '/api/v1/me/keys', {
      body: { name: 'Bot', scope: 'read' },
    });
    expect(making).toMatchObject({ status: 503, body: { code: 'SERVICE_UNAVAILABLE' } });
  });
});
