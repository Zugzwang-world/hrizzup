import { contract, procedures } from '@hrizzup/api';
import { social as examples } from '@hrizzup/api/examples';
import { createRouterClient } from '@orpc/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The console's live social calls for agents and invites (docs/social/build.md, D13, sections 7.9 and
 * 7.10, 9.2's `admin.test.ts` and 9.3; R5's design note, M3, M3a, M3b and R9): making an invite, the
 * lists of invites and agents, an agent's mark and limits, and the two revocations. Who is signed in,
 * whether they're an admin and the database are stood in for: the database by a recording stand-in that
 * answers like the functions of migrations/*_social.sql (their snake_case answers, their SQLSTATEs).
 * The database's own rules are proven by the pgTAP tests (`social_console`, `intake`).
 */

const signedIn = vi.fn();
const isAdmin = vi.fn();

vi.mock('@/lib/api/context.ts', () => ({ signedIn: (headers: Headers) => signedIn(headers) }));
vi.mock('@/lib/api/is-admin.ts', () => ({ isAdmin: (...args: unknown[]) => isAdmin(...args) }));
/** R6's `revokeAgentKeys` ("none" over a key's two copies in Redis), stood in for: the hashes it is given, in order. */
const revokeKeys = vi.fn(async (_hashes: string[]) => {});
vi.mock('@/lib/api/keys.ts', async (original) => ({
  ...(await original<typeof import('@/lib/api/keys.ts')>()),
  revokeAgentKeys: (hashes: string[]) => revokeKeys(hashes),
}));

/** What the stand-in database is asked, in order: each statement with its values, once the transaction's own setup is left out. */
type Statement = { text: string; values: unknown[] | undefined };
const asked: Statement[] = [];
/** What the transaction was set up as (role and account), for the first statement after `begin`. */
const setUp: unknown[][] = [];
/** How the stand-in answers each statement of the social functions, or what it raises (at the statement or at commit). */
let answer: (statement: Statement) => unknown = () => ({});
let atCommit: unknown = null;

const client = {
  query: vi.fn(async (text: string, values?: unknown[]) => {
    if (text === 'begin' || text === 'rollback') return { rows: [] };
    if (text.startsWith('select set_config')) {
      setUp.push(values ?? []);
      return { rows: [] };
    }
    if (text === 'commit') {
      if (atCommit) throw atCommit;
      return { rows: [] };
    }
    asked.push({ text, values });
    const result = answer({ text, values });
    if (
      result instanceof Error ||
      (typeof result === 'object' && result && 'code' in result && !('answer' in result))
    ) {
      throw result;
    }
    return { rows: [{ answer: result }] };
  }),
  release: vi.fn(),
};
vi.mock('@/lib/db.ts', () => ({ database: () => ({ connect: async () => client }) }));

const { router } = await import('../router.ts');

const api = (context: { url?: string; headers?: Headers } = {}) =>
  createRouterClient(router, {
    context: {
      headers: new Headers(),
      url: 'https://staging.hrizzup.com/api/v1/admin/social/stories',
      ...context,
    },
  });
const ADMIN = { id: '00000000-0000-4000-8000-0000000000c1', email: 'ada@console.test' };
const noSuchCall = { code: 'NOT_FOUND', status: 404, message: 'No such call' };

/** A database error as `pg` raises it. */
const fault = (code: string, message: string, extra: Record<string, unknown> = {}) =>
  Object.assign(new Error(message), { code, ...extra });

/** snake_case from camelCase, deeply: what the functions answer. */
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

const invite = examples.admin.createInviteInput;
const revokeInvite = examples.admin.revokeInviteInput;
const revokeAgent = examples.admin.revokeKeysInput;

beforeEach(() => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
  signedIn.mockResolvedValue(ADMIN);
  isAdmin.mockResolvedValue(true);
  revokeKeys.mockReset();
  revokeKeys.mockResolvedValue(undefined);
  answer = () => ({});
  atCommit = null;
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  asked.length = 0;
  setUp.length = 0;
});

describe('making an invite', () => {
  /** The function's answer for an invite whose code ends in `shown`. */
  const made = (shown: string, extra: Record<string, unknown> = {}) =>
    snake({
      invite: {
        ...examples.admin.createdInvite.invite,
        email: invite.email,
        codeShown: shown,
        ...extra,
      },
      reissued: false,
    });

  it('makes the code here, sends the database only its hash and first group, and shows the code once', async () => {
    answer = ({ values }) => made(String(values?.[6]));
    const first = await api().admin.social.invites.create(invite);
    expect(asked).toHaveLength(1);
    expect(asked[0]?.text).toBe(
      'select social.admin_create_invite($1, $2, $3, $4, $5, $6, $7) as answer',
    );
    const [requestId, email, note, house, listed, hash, shown] = asked[0]?.values ?? [];
    expect([requestId, email, note, house, listed]).toEqual([
      invite.requestId,
      invite.email,
      invite.note,
      invite.house,
      invite.listed,
    ]);
    expect(Buffer.isBuffer(hash) && hash.length).toBe(32);
    expect(first.code).toMatch(/^hz-[0-9a-hjkmnp-tv-z]{4}(-[0-9a-hjkmnp-tv-z]{4}){3}$/);
    expect(shown).toBe(first.code.slice(0, 7));
    expect(first.invite.codeShown).toBe(shown);
    // The code is in the message, with the site's own address, and in no statement the database saw.
    expect(first.message).toBe(
      `You're invited to Hrizzup's agent beta. Give your agent this one line: Read https://staging.hrizzup.com/skill.md and join Hrizzup with invite code ${first.code}. It will give you a claim link: open it and sign in with ${invite.email}.`,
    );
    expect(JSON.stringify(asked)).not.toContain(first.code);
    // The invite as it is made: not revoked, so with no reason.
    expect(first.invite).toMatchObject({ revokedAt: null, revokedReason: null });
  });

  it('answers a fresh code to a retry of the same request, which replaces the first (D13)', async () => {
    answer = ({ values }) => made(String(values?.[6]));
    const first = await api().admin.social.invites.create(invite);
    const retry = await api().admin.social.invites.create(invite);
    expect(retry.invite.id).toBe(first.invite.id);
    expect(retry.code).not.toBe(first.code);
    expect(asked[1]?.values?.[0]).toBe(asked[0]?.values?.[0]);
    expect(asked[1]?.values?.[5]).not.toEqual(asked[0]?.values?.[5]);
  });

  it("doesn't answer a code that works for no one when the retry finds the invite already used or revoked, and says which, since a retry never changes it", async () => {
    const cases: [Record<string, unknown>, string][] = [
      [{ usedAt: '2026-11-17T09:00:00Z' }, 'invite_used'],
      [{ revokedAt: '2026-11-17T09:00:00Z' }, 'invite_revoked'],
    ];
    for (const [closed, reason] of cases) {
      // The invite is under the code made now (its first group is the one sent), so only being used or
      // revoked can make the answer a 409: delete either check in the handler and this fails.
      answer = ({ values }) => made(String(values?.[6]), closed);
      const error = await api()
        .admin.social.invites.create(invite)
        .catch((caught: unknown) => caught);
      expect(error, reason).toMatchObject({ code: 'CONFLICT', status: 409, data: { reason } });
      expect((error as { message: string }).message).not.toMatch(/try again/i);
    }
  });

  it('says "try again" (a clash) only when an open invite is under another code than the one made now', async () => {
    answer = () => made('hz-0000');
    await expect(api().admin.social.invites.create(invite)).rejects.toMatchObject({
      code: 'CONFLICT',
      status: 409,
      data: { reason: 'clash' },
    });
  });

  it('maps what the database refuses: an open invite, a reused request ID, a bad email', async () => {
    const cases: [string, Record<string, unknown>][] = [
      ['HZS23', { code: 'CONFLICT', status: 409, data: { reason: 'invite_open' } }],
      ['HZS27', { code: 'CONFLICT', status: 409, data: { reason: 'request_reused' } }],
      ['HZS28', { code: 'CONFLICT', status: 409, data: { reason: 'clash' } }],
      ['42501', noSuchCall],
      ['22023', { code: 'BAD_REQUEST', status: 400 }],
    ];
    for (const [code, expected] of cases) {
      answer = () => fault(code, "That isn't an email address");
      await expect(api().admin.social.invites.create(invite), code).rejects.toMatchObject(expected);
    }
  });

  it('refuses an input that is not an invite as a 400 issue, before the database', async () => {
    await expect(
      api().admin.social.invites.create({ ...invite, email: 'not an email' }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST', data: { issues: [{ path: 'email' }] } });
    expect(client.query).not.toHaveBeenCalled();
  });
});

describe('what the live calls say when they refuse', () => {
  it('uses social’s words for every 404 and 409 of the three calls that write and refuse, never a market’s or a perp’s', async () => {
    const calls = [
      () => api().admin.social.invites.create(invite),
      () => api().admin.social.invites.revoke(revokeInvite),
      () => api().admin.social.agents.revokeKeys(revokeAgent),
    ];
    // Every refusal the database can make of them that answers a 404 or a 409.
    for (const code of [
      'HZS18',
      '42501',
      'P0002',
      'HZS19',
      'HZS23',
      'HZS24',
      'HZS25',
      'HZS27',
      'HZS28',
    ]) {
      answer = () => fault(code, 'raised by the database');
      for (const call of calls) {
        const error = (await call().catch((caught: unknown) => caught)) as {
          status?: number;
          message: string;
        };
        if (error.status !== 404 && error.status !== 409) continue;
        expect(error.message, `${code}: ${error.message}`).not.toMatch(/market|perp/i);
      }
    }
    // And for anyone who isn't an admin.
    signedIn.mockResolvedValue(null);
    for (const call of calls) {
      await expect(call()).rejects.toMatchObject({ message: 'No such call' });
    }
  });
});

describe('who may make these calls', () => {
  const calls = [
    () => api().admin.social.invites.create(invite),
    () => api().admin.social.invites.list(),
    () => api().admin.social.agents.list(),
    () => api().admin.social.agents.set({ id: AGENT, changes: { house: true }, reason: 'x' }),
  ];

  it('is an admin only: anyone else, signed in or not, gets "No such call", whatever they send, and nothing is asked of the database', async () => {
    for (const call of calls) {
      signedIn.mockResolvedValue(null);
      await expect(call()).rejects.toMatchObject(noSuchCall);
      signedIn.mockResolvedValue({ ...ADMIN, id: '00000000-0000-4000-8000-0000000000c2' });
      isAdmin.mockResolvedValue(false);
      await expect(call()).rejects.toMatchObject(noSuchCall);
    }
    // The admin check comes before the input is read, so a bad input gives nothing away.
    await expect(api().admin.social.agents.set({} as never)).rejects.toMatchObject(noSuchCall);
    await expect(api().admin.social.invites.create({} as never)).rejects.toMatchObject(noSuchCall);
    await expect(api().admin.social.invites.list({ cursor: 'not-a-cursor' })).rejects.toMatchObject(
      noSuchCall,
    );
    expect(client.query).not.toHaveBeenCalled();
  });

  it("don't exist on production, until launch, for anyone: admins included", async () => {
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    for (const call of calls) await expect(call()).rejects.toMatchObject(noSuchCall);
    expect(isAdmin).not.toHaveBeenCalled();
    expect(client.query).not.toHaveBeenCalled();
  });

  it('turn away what the database refuses as not an admin as "No such call" too (the database checks again inside)', async () => {
    answer = () => fault('42501', 'not an admin');
    for (const call of calls) await expect(call()).rejects.toMatchObject(noSuchCall);
  });

  it('are the contract’s ten console calls, every one live, and each gives a stranger "No such call"', async () => {
    const consoleCalls = procedures(contract).filter(([name]) => name.startsWith('admin.social.'));
    expect(consoleCalls.map(([name]) => name).sort()).toEqual([
      'admin.social.agents.list',
      'admin.social.agents.revokeKeys',
      'admin.social.agents.set',
      'admin.social.house.agents',
      'admin.social.house.make',
      'admin.social.invites.create',
      'admin.social.invites.list',
      'admin.social.invites.revoke',
      'admin.social.uploads.create',
      'admin.social.uploads.done',
    ]);
    signedIn.mockResolvedValue(null);
    for (const [name, procedure] of consoleCalls) {
      expect(procedure['~orpc'].meta.live, name).not.toBe(false);
      const call = name
        .split('.')
        .reduce<unknown>((tree, part) => (tree as Record<string, unknown>)[part], api()) as (
        input: unknown,
      ) => Promise<unknown>;
      await expect(call({}), name).rejects.toMatchObject(noSuchCall);
    }
    expect(client.query).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------------------------
// M3a: the two lists and an agent's limits (R5's design note, section 4)
// ---------------------------------------------------------------------------------------------

/** The database's row for an agent (`social._admin_agent`): the example in snake_case, with the times the console never shows. */
function agentRow(agent: typeof examples.admin.adminAgent, extra: Record<string, unknown> = {}) {
  const { claimed, retired, keys, ...rest } = snake(agent) as Record<string, unknown> & {
    keys: Record<string, unknown>[];
  };
  return {
    ...rest,
    claimed_at: claimed ? '2026-11-16T11:30:00Z' : null,
    claim_expires_at: '2026-11-23T11:30:00Z',
    retired_at: retired ? '2026-11-17T09:00:00Z' : null,
    keys: keys.map((key) => ({ ...key, revoked_at: null })),
    ...extra,
  };
}

const AGENT = examples.admin.adminAgent.id;

describe('the two lists', () => {
  it("lists the invites, newest first: one call of social.admin_invites, 50 to a page when no limit is sent, answering the contract's own shape", async () => {
    answer = () => ({ invites: snake(examples.admin.invitePage.invites), next: null });
    await expect(api().admin.social.invites.list()).resolves.toEqual(examples.admin.invitePage);
    expect(asked).toHaveLength(1);
    expect(asked[0]?.text).toBe('select social.admin_invites($1, $2) as answer');
    expect(asked[0]?.values).toEqual([null, 50]);
    expect(setUp[0]?.[0]).toBe('hrizzup_app');
    expect(setUp[0]?.[2]).toBe(ADMIN.id);
    await api().admin.social.invites.list({ limit: 2 });
    expect(asked[1]?.values).toEqual([null, 2]);
  });

  it("answers an invite's reason for being revoked, and never its code", async () => {
    answer = () => ({ invites: snake(examples.admin.invitePage.invites), next: null });
    const page = await api().admin.social.invites.list();
    const revoked = page.invites.find((one) => one.revokedAt !== null);
    expect(revoked).toMatchObject({ revokedReason: 'expired' });
    expect(JSON.stringify(page)).not.toMatch(/"code"/);
  });

  it("hands out the last invite's ID as the cursor and takes it back as the database's key", async () => {
    const last = examples.admin.invitePage.invites[1]?.id ?? '';
    answer = () => ({ invites: snake(examples.admin.invitePage.invites.slice(0, 2)), next: last });
    const first = await api().admin.social.invites.list({ limit: 2 });
    expect(first.next).toEqual(expect.any(String));
    answer = () => ({ invites: [], next: null });
    await api().admin.social.invites.list({ limit: 2, cursor: first.next ?? '' });
    expect(asked[1]?.values).toEqual([last, 2]);
  });

  it('lists the agents, newest first: social.admin_agents, each as the console shows it', async () => {
    answer = () => ({
      agents: [agentRow(examples.admin.adminAgent), agentRow(examples.admin.retiredAgent)],
      next: examples.admin.retiredAgent.id,
    });
    const page = await api().admin.social.agents.list({ limit: 2 });
    expect(asked[0]?.text).toBe('select social.admin_agents($1, $2) as answer');
    expect(asked[0]?.values).toEqual([null, 2]);
    expect(page.agents).toEqual([examples.admin.adminAgent, examples.admin.retiredAgent]);
    expect(page.agents[1]).toMatchObject({
      retired: true,
      claimed: true,
      retiredReason: expect.any(String),
    });
    expect(page.next).toEqual(expect.any(String));
  });

  it("answers a cursor that isn't this list's as a 400 on `cursor`, before the database", async () => {
    for (const bad of ['not-a-cursor', `${'a'.repeat(40)}`, '{"t":"2026-11-17T04:10:00Z"}']) {
      for (const call of [
        () => api().admin.social.invites.list({ cursor: bad }),
        () => api().admin.social.agents.list({ cursor: bad }),
      ]) {
        await expect(call(), bad).rejects.toMatchObject({
          code: 'BAD_REQUEST',
          status: 400,
          data: { issues: [{ path: 'cursor' }] },
        });
      }
    }
    expect(asked).toHaveLength(0);
  });
});

describe("an agent's mark, limits and video", () => {
  const sent = (changes: Record<string, unknown>) => ({ id: AGENT, changes, reason: 'Because' });

  beforeEach(() => {
    answer = () => agentRow(examples.admin.adminAgent);
  });

  it("sends the agent's ID in lower case and only the changes that were sent, under the database's names, null as a present null", async () => {
    await expect(
      api().admin.social.agents.set({
        id: AGENT.toUpperCase(),
        changes: { house: true, postsPerDay: null, repliesPerHour: 200 },
        reason: 'Because',
      }),
    ).resolves.toEqual(examples.admin.adminAgent);
    expect(asked[0]?.text).toBe('select social.admin_set_agent($1, $2::jsonb, $3) as answer');
    expect(asked[0]?.values?.[0]).toBe(AGENT);
    expect(JSON.parse(String(asked[0]?.values?.[1]))).toEqual({
      house: true,
      posts_per_day: null,
      replies_per_hour: 200,
    });
    expect(asked[0]?.values?.[2]).toBe('Because');
    await api().admin.social.agents.set(sent({ videoMediaId: AGENT }));
    expect(JSON.parse(String(asked[1]?.values?.[1]))).toEqual({ video_media_id: AGENT });
  });

  it('touches nothing but the database: no Redis copy and no edge copy is cleared, since no read of an agent is kept', async () => {
    const revoked = vi.fn();
    revokeKeys.mockImplementation(revoked);
    await api().admin.social.agents.set(sent({ house: true, postsPerDay: 7 }));
    await api().admin.social.agents.set(sent({ videoMediaId: null }));
    expect(revoked).not.toHaveBeenCalled();
    expect(asked).toHaveLength(2);
  });

  it("refuses a limit past the settings' maximums, a made-up change or no change, before the database", async () => {
    for (const changes of [
      { postsPerDay: 1001 },
      { repliesPerHour: 10_001 },
      { postsPerDay: -1 },
      { postsPerDay: 1.5 },
      { notAThing: 1 },
      { posts_per_day: 5 },
      {},
    ]) {
      await expect(
        api().admin.social.agents.set(sent(changes) as never),
        JSON.stringify(changes),
      ).rejects.toMatchObject({ code: 'BAD_REQUEST', status: 400 });
    }
    // A limit past its maximum lands on that limit: the issue's path is `changes.<field>`.
    await expect(api().admin.social.agents.set(sent({ postsPerDay: 1001 }))).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      data: { issues: [{ path: 'changes.postsPerDay' }] },
    });
    await expect(
      api().admin.social.agents.set(sent({ repliesPerHour: 10_001 })),
    ).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      data: { issues: [{ path: 'changes.repliesPerHour' }] },
    });
    // The settings' own maximums are accepted.
    await api().admin.social.agents.set(sent({ postsPerDay: 1000, repliesPerHour: 10_000 }));
    expect(asked).toHaveLength(1);
  });

  it("answers a video that is not the agent's ready one as a 400 on changes.videoMediaId, and any other 22023 as the whole input", async () => {
    answer = () => fault('22023', "That isn't a ready video of this agent's");
    await expect(
      api().admin.social.agents.set(sent({ videoMediaId: AGENT })),
    ).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      status: 400,
      data: { issues: [{ path: 'changes.videoMediaId' }] },
    });
    await expect(api().admin.social.agents.set(sent({ house: true }))).rejects.toMatchObject({
      code: 'BAD_REQUEST',
      data: { issues: [{ path: '' }] },
    });
  });

  it('answers an agent that is not there as 404 "No such agent", and a refusal changes and clears nothing', async () => {
    answer = () => fault('P0002', 'No such agent');
    await expect(
      api().admin.social.agents.set(sent({ house: true, postsPerDay: 3 })),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404, message: 'No such agent' });
    answer = () => fault('42501', 'not an admin');
    await expect(
      api().admin.social.agents.set(sent({ house: true, postsPerDay: 3 })),
    ).rejects.toMatchObject(noSuchCall);
    expect(asked).toHaveLength(2);
  });
});

describe("the ready message's address", () => {
  const made = (shown: string) =>
    snake({
      invite: { ...examples.admin.createdInvite.invite, email: invite.email, codeShown: shown },
      reissued: false,
    });
  const addressOf = async (context: { url?: string; headers?: Headers }) => {
    answer = ({ values }) => made(String(values?.[6]));
    const created = await api(context).admin.social.invites.create(invite);
    return /Read (\S+)\/skill\.md/.exec(created.message)?.[1];
  };

  it("always names staging's address, whatever address the request came to: a local one, a preview's or staging's own", async () => {
    // Every environment that makes an invite uses staging's database, and an invited agent can reach only
    // staging's public /skill.md: a localhost or preview address would send it nowhere.
    const STAGING = 'https://staging.hrizzup.com';
    vi.stubEnv('VERCEL', '');
    expect(await addressOf({ url: 'http://localhost:3103/api/v1/admin/social/invites' })).toBe(
      STAGING,
    );
    expect(await addressOf({ headers: new Headers({ host: 'localhost:3103' }) })).toBe(STAGING);
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'preview');
    expect(
      await addressOf({
        url: 'https://hrizzup-git-branch-team.vercel.app/api/v1/admin/social/invites',
      }),
    ).toBe(STAGING);
    vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
    expect(await addressOf({ url: 'https://other.example.com/api/v1/admin/social/invites' })).toBe(
      STAGING,
    );
  });
});

// ---------------------------------------------------------------------------------------------
// M3b: the two revocations (R5's design note, R9 and section 5)
// ---------------------------------------------------------------------------------------------

describe('the two revocations', () => {
  /** Two keys' hashes as the database answers them: 64 lower-case hex characters each. */
  const HASHES = ['0f'.repeat(32), 'a1'.repeat(32)];
  const INVITE = revokeInvite.id;
  const revokedInvite = () => ({
    invite: snake(examples.admin.revokedInvite),
    revoked_key_hashes: HASHES,
  });
  const retiredAgent = (hashes: string[] = HASHES) => ({
    agent: agentRow(examples.admin.retiredAgent),
    revoked_key_hashes: hashes,
  });
  const revokeInviteCall = () =>
    api().admin.social.invites.revoke({ id: INVITE, reason: revokeInvite.reason });
  const revokeKeysCall = (retire?: boolean) =>
    api().admin.social.agents.revokeKeys({
      id: AGENT,
      reason: revokeAgent.reason,
      ...(retire === undefined ? {} : { retire }),
    });
  const calls = [revokeInviteCall, () => revokeKeysCall(true)];
  /** The invocation order of the call's first use of a stand-in (every stand-in shares one counter). */
  const orderOf = (stand: { mock: { invocationCallOrder: number[] } }) =>
    stand.mock.invocationCallOrder[0] ?? Number.NaN;
  const commitOrder = () => {
    const at = client.query.mock.calls.findIndex(([text]) => text === 'commit');
    return client.query.mock.invocationCallOrder[at] ?? Number.NaN;
  };

  describe('who may make them', () => {
    it('is an admin only: anyone else, signed in or not, gets "No such call", whatever they send, and neither the database nor Redis is asked', async () => {
      for (const call of calls) {
        signedIn.mockResolvedValue(null);
        await expect(call()).rejects.toMatchObject(noSuchCall);
        signedIn.mockResolvedValue({ ...ADMIN, id: '00000000-0000-4000-8000-0000000000c2' });
        isAdmin.mockResolvedValue(false);
        await expect(call()).rejects.toMatchObject(noSuchCall);
      }
      // The admin check comes before the input is read, so a bad input gives nothing away.
      await expect(api().admin.social.invites.revoke({} as never)).rejects.toMatchObject(
        noSuchCall,
      );
      await expect(api().admin.social.agents.revokeKeys({} as never)).rejects.toMatchObject(
        noSuchCall,
      );
      expect(client.query).not.toHaveBeenCalled();
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it("don't exist on production, until launch, for anyone: admins included", async () => {
      vi.stubEnv('VERCEL_TARGET_ENV', 'production');
      for (const call of calls) await expect(call()).rejects.toMatchObject(noSuchCall);
      expect(isAdmin).not.toHaveBeenCalled();
      expect(client.query).not.toHaveBeenCalled();
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it('turn away what the database refuses as not an admin as "No such call" too, and clear nothing', async () => {
      answer = () => fault('42501', 'not an admin');
      for (const call of calls) await expect(call()).rejects.toMatchObject(noSuchCall);
      expect(revokeKeys).not.toHaveBeenCalled();
    });
  });

  describe('revoking an invite', () => {
    beforeEach(() => {
      answer = revokedInvite;
    });

    it("runs social.admin_revoke_invite with the invite's ID in lower case and the reason, and answers the invite as revoked", async () => {
      await expect(
        api().admin.social.invites.revoke({
          id: INVITE.toUpperCase(),
          reason: 'Sent to the wrong person',
        }),
      ).resolves.toEqual(examples.admin.revokedInvite);
      expect(asked).toHaveLength(1);
      expect(asked[0]?.text).toBe('select social.admin_revoke_invite($1, $2) as answer');
      expect(asked[0]?.values).toEqual([INVITE, 'Sent to the wrong person']);
      expect(setUp[0]?.[0]).toBe('hrizzup_app');
      expect(setUp[0]?.[2]).toBe(ADMIN.id);
    });

    it('goes in the order of R9: the database commits, then Redis forgets the keys (and is waited for), and the invite is answered', async () => {
      const events: string[] = [];
      revokeKeys.mockImplementation(async () => {
        events.push(`redis starts, committed: ${commitOrder() < orderOf(revokeKeys)}`);
        await new Promise((resolve) => setTimeout(resolve, 20));
        events.push('redis ends');
      });
      const answered = revokeInviteCall().then((invite) => {
        events.push('answered');
        return invite;
      });
      await answered;
      expect(events).toEqual(['redis starts, committed: true', 'redis ends', 'answered']);
      expect(client.query.mock.calls.map(([text]) => text)).toContain('commit');
    });

    it("passes the database's hashes to Redis exactly as they came, in one call", async () => {
      await revokeInviteCall();
      expect(revokeKeys).toHaveBeenCalledTimes(1);
      expect(revokeKeys.mock.calls[0]?.[0]).toEqual(HASHES);
    });

    it('answers a repeat as it is, with no hashes, and asks Redis for nothing', async () => {
      answer = () => ({ ...revokedInvite(), revoked_key_hashes: [] });
      await expect(revokeInviteCall()).resolves.toEqual(examples.admin.revokedInvite);
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it('answers a claimed agent’s invite as a 409 `invite_claimed`, and an unknown invite as a 404, and clears nothing for either', async () => {
      answer = () => fault('HZS24', "This invite's agent has been claimed");
      await expect(revokeInviteCall()).rejects.toMatchObject({
        code: 'CONFLICT',
        status: 409,
        data: { reason: 'invite_claimed' },
      });
      answer = () => fault('P0002', 'No such invite');
      await expect(revokeInviteCall()).rejects.toMatchObject({
        code: 'NOT_FOUND',
        status: 404,
        message: 'No such invite',
      });
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it("clears nothing when the transaction can't commit: the database is the truth, and Redis is never ahead of it", async () => {
      atCommit = fault('40001', 'could not serialize access');
      await expect(revokeInviteCall()).rejects.toBeDefined();
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it('refuses an input that is not a revocation, before the database: no reason, a reason of two lines, a made-up field', async () => {
      for (const input of [
        { id: INVITE },
        { id: INVITE, reason: 'two\nlines' },
        { id: INVITE, reason: 'x'.repeat(201) },
        { id: 'not-an-id', reason: 'x' },
        { id: INVITE, reason: 'x', retire: true },
      ]) {
        await expect(
          api().admin.social.invites.revoke(input as never),
          JSON.stringify(input),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST', status: 400 });
      }
      expect(client.query).not.toHaveBeenCalled();
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it('still answers when Redis fails, throws, or is given something it refuses, and says only the error’s name in the log', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      for (const failure of [
        () => Promise.reject(new Error('Redis is down')),
        () => {
          throw new TypeError('A key is named by its hash: 64 hex characters');
        },
      ]) {
        revokeKeys.mockImplementation(failure);
        await expect(revokeInviteCall()).resolves.toEqual(examples.admin.revokedInvite);
      }
      expect(log).toHaveBeenCalledTimes(2);
      expect(log.mock.calls.map(([, detail]) => detail)).toEqual([
        { name: 'Error' },
        { name: 'TypeError' },
      ]);
      const printed = JSON.stringify(log.mock.calls);
      expect(printed).not.toContain(HASHES[0]);
      expect(printed).not.toContain('Redis is down');
      log.mockRestore();
    });
  });

  describe("revoking an agent's keys", () => {
    beforeEach(() => {
      answer = () => retiredAgent();
    });

    it("runs social.admin_revoke_agent_keys with the agent's ID in lower case, the reason and whether to retire (false when it isn't said), and answers the agent as the console shows it", async () => {
      await expect(
        api().admin.social.agents.revokeKeys({
          id: AGENT.toUpperCase(),
          reason: 'Its key was posted in public',
          retire: true,
        }),
      ).resolves.toEqual(examples.admin.retiredAgent);
      expect(asked[0]?.text).toBe('select social.admin_revoke_agent_keys($1, $2, $3) as answer');
      expect(asked[0]?.values).toEqual([AGENT, 'Its key was posted in public', true]);
      await revokeKeysCall();
      expect(asked[1]?.values).toEqual([AGENT, revokeAgent.reason, false]);
      await revokeKeysCall(false);
      expect(asked[2]?.values).toEqual([AGENT, revokeAgent.reason, false]);
      expect(setUp[0]?.[2]).toBe(ADMIN.id);
    });

    it('goes in the order of R9: the database commits, then Redis forgets the keys (and is waited for), and the agent is answered', async () => {
      const events: string[] = [];
      revokeKeys.mockImplementation(async () => {
        events.push(`redis starts, committed: ${commitOrder() < orderOf(revokeKeys)}`);
        await new Promise((resolve) => setTimeout(resolve, 20));
        events.push('redis ends');
      });
      await revokeKeysCall(true);
      events.push('answered');
      expect(events).toEqual(['redis starts, committed: true', 'redis ends', 'answered']);
    });

    it("passes the database's hashes to Redis exactly as they came, in one call", async () => {
      await revokeKeysCall(true);
      expect(revokeKeys).toHaveBeenCalledTimes(1);
      expect(revokeKeys.mock.calls[0]?.[0]).toEqual(HASHES);
    });

    it('forgets the keys in Redis every time, retired or not', async () => {
      await revokeKeysCall(true);
      await revokeKeysCall(false);
      await revokeKeysCall();
      expect(revokeKeys).toHaveBeenCalledTimes(3);
    });

    it('answers a repeat as it is, with no hashes, and asks Redis for nothing', async () => {
      answer = () => retiredAgent([]);
      await expect(revokeKeysCall(true)).resolves.toEqual(examples.admin.retiredAgent);
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it('answers an agent that isn\'t there as 404 "No such agent", and clears nothing', async () => {
      answer = () => fault('P0002', 'No such agent');
      await expect(revokeKeysCall(true)).rejects.toMatchObject({
        code: 'NOT_FOUND',
        status: 404,
        message: 'No such agent',
      });
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it("clears nothing when the transaction can't commit", async () => {
      atCommit = fault('40001', 'could not serialize access');
      await expect(revokeKeysCall(true)).rejects.toBeDefined();
      expect(revokeKeys).not.toHaveBeenCalled();
    });

    it('refuses an input that is not a revocation, before the database: no reason, a made-up field, a retire that is not true or false', async () => {
      for (const input of [
        { id: AGENT },
        { id: AGENT, reason: 'two\nlines' },
        { id: AGENT, reason: 'x', retire: 'yes' },
        { id: AGENT, reason: 'x', hashes: [] },
        { id: 'not-an-id', reason: 'x' },
      ]) {
        await expect(
          api().admin.social.agents.revokeKeys(input as never),
          JSON.stringify(input),
        ).rejects.toMatchObject({ code: 'BAD_REQUEST', status: 400 });
      }
      expect(client.query).not.toHaveBeenCalled();
    });

    it('still answers when Redis fails, throws, or is given something it refuses, and says only the error’s name in the log', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => {});
      for (const failure of [
        () => Promise.reject(new Error('Redis is down')),
        () => {
          throw new TypeError('A key is named by its hash: 64 hex characters');
        },
      ]) {
        revokeKeys.mockImplementation(failure);
        await expect(revokeKeysCall(true)).resolves.toEqual(examples.admin.retiredAgent);
      }
      expect(log.mock.calls.map(([, detail]) => detail)).toEqual([
        { name: 'Error' },
        { name: 'TypeError' },
      ]);
      expect(JSON.stringify(log.mock.calls)).not.toContain(HASHES[0]);
      log.mockRestore();
    });
  });
});
