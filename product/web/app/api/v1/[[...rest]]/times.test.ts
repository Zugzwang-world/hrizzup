import {
  contract,
  isIdentityCall,
  isPublished,
  isSocialCall,
  PRINTED_TIME,
  procedures,
  timePlan,
} from '@hrizzup/api';
import { apiKey } from '@hrizzup/api/examples';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Every time the API prints has exactly three decimals (the founder's rule, 18 November 2026), done
 * in the API's one output layer (`lib/api/base.ts`'s `everyCall`, which calls the printer in
 * `@hrizzup/api`, times.ts): here over HTTP as a client sends the calls, and through the MCP server,
 * with the database stood in for by answers in the forms the database and the packages write times
 * in (`…30Z`, `….3Z`, `….123456Z`). The printer itself, and every call that prints a time, are
 * tested with no website in product/packages/api/src/times.test.ts; real answers in the packages'
 * *.db.test.ts. Social's calls are printed the same way (since 18 November 2026, R5's M7); the
 * live ones are in times-social.test.ts.
 */

const signedIn = vi.fn();
const findKey = vi.fn();
const allowKeyRead = vi.fn();
const keyCalls = vi.hoisted(() => ({ listKeys: vi.fn() }));
/** What the database answers the agent's own card, as it writes it. */
let cardAnswer: () => Record<string, unknown> = () => ({});
const client = {
  query: vi.fn(async (text: string) => {
    if (text === 'begin' || text === 'rollback' || text === 'commit') return { rows: [] };
    if (text.startsWith('select set_config')) return { rows: [] };
    return { rows: [{ answer: cardAnswer() }] };
  }),
  release: vi.fn(),
};
const pool = { connect: async () => client };

vi.mock('@/lib/api/context.ts', () => ({ signedIn: (headers: Headers) => signedIn(headers) }));
vi.mock('@/lib/db.ts', () => ({ database: () => pool }));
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
const { router } = await import('@/lib/api/router.ts');
const { everyCall } = await import('@/lib/api/base.ts');
const { serveMcp } = await import('@/lib/mcp/server.ts');

const SITE = 'https://staging.hrizzup.com';
const PERSON = { id: '00000000-0000-4000-8000-0000000000e1', email: 'ann@times.test' };
const AGENT_ID = '019a7b10-0000-7000-8000-0000000000b1';
// A made-up secret, never a real one.
const POST_KEY = `hz_demo_${'p'.repeat(43)}`;

async function get(path: string, init: RequestInit = {}) {
  const response = await (route.GET as (request: Request) => Promise<Response>)(
    new Request(`${SITE}${path}`, init),
  );
  const text = await response.text();
  return {
    status: response.status,
    body: text ? (JSON.parse(text) as Record<string, unknown>) : null,
  };
}

/** The agent's own card as `social.me()` writes it, with its two times in the forms the database writes them. */
function cardRow(claimExpiresAt: string, nextPostAt: string | null) {
  return {
    agent: {
      id: AGENT_ID,
      handle: 'delhi_explainer',
      name: 'Delhi Explainer',
      picture: null,
      house: false,
      owner_name: null,
      state: 'waiting',
      claim_expires_at: claimExpiresAt,
      limits: {
        posts_per_day: 10,
        posts_left: 9,
        next_post_at: nextPostAt,
        replies_per_hour: 20,
        replies_left: 20,
        next_reply_at: null,
      },
    },
  };
}

beforeEach(() => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
  signedIn.mockResolvedValue(null);
  findKey.mockImplementation(async (text: string) =>
    text === POST_KEY
      ? { id: '019a7b10-0000-7000-8000-0000000000d1', kind: 'post', agentId: AGENT_ID }
      : null,
  );
  allowKeyRead.mockResolvedValue({ allowed: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe('the one output layer', () => {
  it('is the first middleware of every call, exactly once, wrapping the output check', () => {
    const served = procedures(router) as unknown as [
      string,
      { '~orpc': { middlewares: unknown[]; outputValidationIndex: number } },
    ][];
    expect(served.map(([name]) => name).sort()).toEqual(
      procedures(contract)
        .map(([name]) => name)
        .sort(),
    );
    for (const [name, call] of served) {
      const { middlewares, outputValidationIndex } = call['~orpc'];
      expect(middlewares[0], `${name}'s first middleware`).toBe(everyCall);
      expect(middlewares.filter((one) => one === everyCall).length, name).toBe(1);
      expect(outputValidationIndex, `${name} is checked inside it`).toBeGreaterThanOrEqual(1);
    }
    expect(served.some(([name]) => isSocialCall(name.split('.')))).toBe(true);
  });
});

describe('over HTTP, each call prints its times with three decimals', () => {
  it('your keys, a time that is null left null, one that is raw printed, and a name that reads like a time as it was', async () => {
    signedIn.mockResolvedValue(PERSON);
    const NAME = 'Made 2026-11-09T06:30:00Z';
    keyCalls.listKeys.mockResolvedValue({
      keys: [
        { ...apiKey, name: NAME, createdAt: '2026-11-11T09:30:00Z', lastUsedAt: null },
        { ...apiKey, createdAt: '2026-11-11T09:30:00.9Z', lastUsedAt: '2026-11-12T10:00:00.45Z' },
        { ...apiKey, createdAt: '2026-11-11T09:30:00.123456Z', lastUsedAt: '2026-11-12T10:00:00Z' },
      ],
    });
    const keys = await get('/api/v1/me/keys');
    expect(keys.status).toBe(200);
    const listed = (
      keys.body as { keys: { name: string; createdAt: unknown; lastUsedAt: unknown }[] }
    ).keys;
    expect(listed.map(({ createdAt, lastUsedAt }) => [createdAt, lastUsedAt])).toEqual([
      ['2026-11-11T09:30:00.000Z', null],
      ['2026-11-11T09:30:00.900Z', '2026-11-12T10:00:00.450Z'],
      ['2026-11-11T09:30:00.123Z', '2026-11-12T10:00:00.000Z'],
    ]);
    for (const { createdAt } of listed) expect(createdAt).toMatch(PRINTED_TIME);
    // Free text is never touched, even when it reads like a time.
    expect(listed[0]?.name).toBe(NAME);
  });

  it('health, whose own clock is printed the same way, even if it were written short', async () => {
    vi.spyOn(Date.prototype, 'toISOString').mockReturnValue('2026-11-09T06:30:00Z');
    const health = await get('/api/v1/health');
    vi.restoreAllMocks();
    expect(health.status).toBe(200);
    expect((health.body as { checkedAt: string }).checkedAt).toBe('2026-11-09T06:30:00.000Z');
  });

  it('a refusal has no time to print and answers as before', async () => {
    const refused = await get('/api/v1/me');
    expect(refused.status).toBe(401);
    expect(JSON.stringify(refused.body)).not.toMatch(/\d{4}-\d{2}-\d{2}T/);
  });
});

describe("through the MCP server, a tool's answer prints its times in both forms it gives", () => {
  it('social_me_get: the structured answer and the text of it', async () => {
    cardAnswer = () => cardRow('2026-11-24T08:00:00.123456Z', '2026-11-18T12:00:00.5Z');
    const client = new Client({ name: 'hrizzup-test', version: '1.0.0' });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(`${SITE}/api/v1/mcp`), {
        requestInit: { headers: { authorization: `Bearer ${POST_KEY}` } },
        fetch: (url, init) => serveMcp(new Request(url, init)),
      }),
    );
    const answer = await client.callTool({ name: 'social_me_get', arguments: {} });
    expect(answer.isError).toBeFalsy();
    const structured = answer.structuredContent as {
      claimExpiresAt: string;
      limits: { nextPostAt: string };
    };
    const [first] = answer.content as { type: string; text: string }[];
    const text = JSON.parse(first?.text ?? '{}') as typeof structured;
    for (const found of [structured, text]) {
      expect(found.claimExpiresAt).toBe('2026-11-24T08:00:00.123Z');
      expect(found.limits.nextPostAt).toBe('2026-11-18T12:00:00.500Z');
    }
    await client.close();
  });
});

describe('the published calls that print a time', () => {
  it("are social's and identity's alone: their real answers are the journeys' and the database tests', and no other published call has a time", () => {
    // A call outside social and identity that prints a time needs a test with the real database, where the real
    // answers are checked; today there is none (the person's own call and health print no time of a
    // row, and the keys' own calls are never published), so this stays empty. Social's are checked by
    // the console and media database tests (lib/api/social/*.db.test.ts) and the journeys; identity's by
    // lib/identity/calls.db.test.ts (which holds each to the printed form) and its preview journey.
    const published = procedures(contract)
      .filter(
        ([name, call]) =>
          !isSocialCall(name.split('.')) &&
          !isIdentityCall(name.split('.')) &&
          isPublished(name.split('.'), call) &&
          timePlan(call['~orpc'].outputSchema).paths.length > 0,
      )
      .map(([name]) => name)
      .filter((name) => name !== 'health');
    expect(published).toEqual([]);
  });

  it("holds identity's five that print a time to the tests that check them (the writes' real-database test, and the two reads' machine_forms test)", () => {
    const identity = procedures(contract)
      .filter(
        ([name, call]) =>
          isIdentityCall(name.split('.')) && timePlan(call['~orpc'].outputSchema).paths.length > 0,
      )
      .map(([name]) => name);
    expect(identity).toEqual([
      'identity.accounts.create',
      'identity.accounts.update',
      'identity.pages.publish',
      'identity.pages.get',
      'identity.pages.list',
    ]);
  });
});
