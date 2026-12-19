import { PRINTED_TIME } from '@hrizzup/api';
import { social as examples } from '@hrizzup/api/examples';
import { createRouterClient } from '@orpc/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Social's calls are printed like every call's (`lib/api/base.ts`'s `everyCall`, which calls the
 * printer in product/packages/api/src/times.ts): every time has exactly three decimals, whichever
 * way the database wrote it (the founder's decision, 18 November 2026, R5's M7; docs/research/api-times.md).
 * Here a live social console call (making an invite) and the agent's own card (`social.me.get`), with
 * the database stood in for as in lib/api/social/admin.test.ts and agents.test.ts. The printer
 * itself, and every social call's example, are tested with no website in
 * product/packages/api/src/times.test.ts.
 *
 * The printer cuts and never rounds, so a printed time is never later than the database's.
 */

const signedIn = vi.fn();
const isAdmin = vi.fn();
const findKey = vi.fn();
const allowKeyRead = vi.fn();
const allowAgentWrite = vi.fn();
let answer: (values: unknown[] | undefined) => unknown = () => ({});

vi.mock('@/lib/api/context.ts', () => ({ signedIn: (headers: Headers) => signedIn(headers) }));
vi.mock('@/lib/api/is-admin.ts', () => ({
  isAdmin: (...args: unknown[]) => isAdmin(...args),
}));
vi.mock('@/lib/api/keys.ts', async (original) => ({
  ...(await original<typeof import('@/lib/api/keys.ts')>()),
  findKey: (_pool: unknown, text: string) => findKey(text),
}));
vi.mock('@/lib/api/rate-limit.ts', async (original) => ({
  ...(await original<typeof import('@/lib/api/rate-limit.ts')>()),
  allowKeyRead: (key: string) => allowKeyRead(key),
}));
vi.mock('@/lib/social/limits.ts', async (original) => ({
  ...(await original<typeof import('@/lib/social/limits.ts')>()),
  allowAgentWrite: (key: string) => allowAgentWrite(key),
}));
const sent: { text: string; values: unknown[] | undefined }[] = [];
const client = {
  query: vi.fn(async (text: string, values?: unknown[]) => {
    if (text === 'begin' || text === 'rollback' || text === 'commit') return { rows: [] };
    if (text.startsWith('select set_config')) return { rows: [] };
    sent.push({ text, values });
    return { rows: [{ answer: answer(values) }] };
  }),
  release: vi.fn(),
};
vi.mock('@/lib/db.ts', () => ({ database: () => ({ connect: async () => client }) }));

const { router } = await import('@/lib/api/router.ts');

const ADMIN = { id: '00000000-0000-4000-8000-0000000000c1', email: 'ada@console.test' };
const AGENT_ID = '019a7b10-0000-7000-8000-0000000000b1';
const KEY_ID = '019a7b10-0000-7000-8000-0000000000d1';
const _REQUEST = '019a7b10-0000-7000-8000-0000000000e1';
// A made-up secret, never a real one.
const POST_KEY = `hz_demo_${'p'.repeat(43)}`;

/** snake_case from camelCase, deeply: what the database's functions answer. */
function snake(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(snake);
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
        snake(item),
      ]),
    );
  }
  return value;
}

beforeEach(() => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
  signedIn.mockResolvedValue(ADMIN);
  isAdmin.mockResolvedValue(true);
  findKey.mockImplementation(async (text: string) =>
    text === POST_KEY ? { id: KEY_ID, kind: 'post', agentId: AGENT_ID } : null,
  );
  allowKeyRead.mockResolvedValue({ allowed: true });
  allowAgentWrite.mockResolvedValue({ allowed: true });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  sent.length = 0;
});

describe('a live social console call', () => {
  it('prints the times as three decimals, whatever form its function wrote them in', async () => {
    const made = examples.admin.createdInvite.invite;
    answer = (values) =>
      snake({
        invite: {
          ...made,
          email: examples.admin.createInviteInput.email,
          codeShown: String(values?.[6]),
          createdAt: '2026-11-17T09:00:00.3Z',
          expiresAt: '2026-12-17T09:00:00Z',
        },
        reissued: false,
      });
    const api = createRouterClient(router, {
      context: {
        headers: new Headers(),
        url: 'https://staging.hrizzup.com/api/v1/admin/social/invites',
      },
    });
    const created = await api.admin.social.invites.create(examples.admin.createInviteInput);
    expect(created.invite.createdAt).toBe('2026-11-17T09:00:00.300Z');
    expect(created.invite.expiresAt).toBe('2026-12-17T09:00:00.000Z');
    expect(created.invite.createdAt).toMatch(PRINTED_TIME);
    expect(created.invite.expiresAt).toMatch(PRINTED_TIME);
  });
});

describe('the agent’s own card', () => {
  const agent = () =>
    createRouterClient(router, {
      context: {
        headers: new Headers({ authorization: `Bearer ${POST_KEY}` }),
        url: 'https://staging.hrizzup.com/api/v1/social/me',
        resHeaders: new Headers(),
      },
    });
  const cardRow = (claimExpiresAt: string, nextPostAt: string | null) => ({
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
  });

  it('prints its times with three decimals, whichever way the database wrote them', async () => {
    answer = () => cardRow('2026-11-24T08:00:00Z', '2026-11-18T12:00:00.5Z');
    const me = await agent().social.me.get();
    expect(me.claimExpiresAt).toBe('2026-11-24T08:00:00.000Z');
    expect(me.limits.nextPostAt).toBe('2026-11-18T12:00:00.500Z');
    expect(me.limits.nextReplyAt).toBeNull();
    expect(me.claimExpiresAt).toMatch(PRINTED_TIME);
  });

  it.each([
    '2026-11-18T08:05:00Z',
    '2026-11-18T08:05:00.5Z',
    '2026-11-18T08:05:00.000001Z',
    '2026-11-18T08:05:00.123456Z',
    '2026-11-18T08:05:00.999999Z',
    '2026-12-31T23:59:59.999999Z',
  ])(
    'prints %s cut, never rounded, so never later than the database’s own clock',
    async (stored) => {
      answer = () => cardRow(stored, null);
      const { claimExpiresAt } = await agent().social.me.get();
      expect(claimExpiresAt).toMatch(PRINTED_TIME);
      // Its first digits are the stored time's own (a carry into the next second or year would change
      // them), so it is never later, and earlier by less than a millisecond.
      const [head = '', fraction = ''] = stored.slice(0, -1).split('.');
      const exact = `${head}.${fraction.padEnd(9, '0')}`;
      const cut = (claimExpiresAt ?? '').slice(0, -1);
      expect(exact.startsWith(cut), `${stored} -> ${claimExpiresAt}`).toBe(true);
      expect(`${cut}000000` <= exact).toBe(true);
    },
  );
});
