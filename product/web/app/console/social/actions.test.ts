import { ORPCError } from '@orpc/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UUID_TEXT } from '@/lib/social/console-forms.ts';
import { START, sendId } from '@/lib/social/console-state.ts';

/**
 * The social console's forms (actions.ts): to anyone but an admin, each answers "not found" before it reads
 * anything sent. An admin's: `listed` must be chosen (nothing is sent without it), every refusal comes back in
 * words with what was typed kept, only the changes really made are sent, and the code of an invite is in the
 * answer of its own success and nowhere else. Who is an admin, and the typed API's answers, are stood in for
 * here; the calls themselves are tested with the API and the database.
 */

const consoleAdmin = vi.fn();
const social = {
  invites: { create: vi.fn(), revoke: vi.fn(), list: vi.fn() },
  agents: { set: vi.fn(), revokeKeys: vi.fn() },
};

vi.mock('@/lib/console.ts', () => ({ consoleAdmin: () => consoleAdmin() }));
vi.mock('@/lib/api/server.ts', () => ({ serverApi: { admin: { social } } }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));

const { makeInviteAction, revokeInviteAction, revokeAgentKeysAction, setAgentAction } =
  await import('./actions.ts');

const NOW = new Date('2026-11-18T12:00:00.000Z');
const REQUEST = '019a6b3c-0001-7000-8000-0000000000aa';
const INVITE = '019a6b3c-0003-7000-8000-000000000003';
const CODE = 'hz-aaaa-bbbb-cccc-dddd';

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const refusal = (code: string, status: number, message: string, data?: unknown) =>
  new ORPCError(code, { status, message, ...(data === undefined ? {} : { data }) });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  consoleAdmin.mockResolvedValue({ account: 'admin', pool: {} });
});
afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('the social console’s forms, to anyone but an admin', () => {
  it('answer "not found" before reading anything, whatever was sent', async () => {
    consoleAdmin.mockResolvedValue(null);
    const attempts: [(before: typeof START, sent: FormData) => Promise<unknown>, FormData][] = [
      [makeInviteAction, form({ requestId: REQUEST, email: 'a@b.test', listed: 'unlisted' })],
      [makeInviteAction, form({ email: 'not an email' })],
      [revokeInviteAction, form({ id: INVITE, reason: 'x' })],
      [setAgentAction, form({ id: INVITE, house: 'on', reason: 'x' })],
      [revokeAgentKeysAction, form({ id: INVITE, reason: 'x' })],
    ];
    for (const [action, sent] of attempts) {
      await expect(action(START, sent)).rejects.toThrow('NOT_FOUND');
    }
    for (const group of Object.values(social)) {
      for (const call of Object.values(group)) expect(call).not.toHaveBeenCalled();
    }
  });
});

describe('making an invite', () => {
  const good = { requestId: REQUEST, email: ' Someone@Journey.test ', listed: 'unlisted' };

  it('sends what was typed with listed chosen, and answers the code once with a fresh ID for the next', async () => {
    social.invites.create.mockResolvedValue({
      invite: { email: 'someone@journey.test' },
      code: CODE,
      message: `Read /skill.md ... ${CODE} ...`,
    });
    const answer = await makeInviteAction(
      START,
      form({ ...good, note: ' for a test ', house: 'on' }),
    );
    expect(social.invites.create).toHaveBeenCalledWith({
      requestId: REQUEST,
      email: 'Someone@Journey.test',
      note: 'for a test',
      house: true,
      listed: false,
    });
    expect(answer.made).toEqual({
      code: CODE,
      message: `Read /skill.md ... ${CODE} ...`,
      email: 'someone@journey.test',
    });
    expect(answer.error).toBeNull();
    expect(answer.values).toEqual({});
    expect(UUID_TEXT.test(answer.nextId ?? '')).toBe(true);
    expect(answer.nextId).not.toBe(REQUEST);
  });

  it('leaves out a blank note, and makes it an outside agent unless the box is ticked', async () => {
    social.invites.create.mockResolvedValue({
      invite: { email: 'a@b.test' },
      code: CODE,
      message: 'm',
    });
    await makeInviteAction(START, form({ ...good, listed: 'listed', note: '  ' }));
    expect(social.invites.create).toHaveBeenCalledWith({
      requestId: REQUEST,
      email: 'Someone@Journey.test',
      house: false,
      listed: true,
    });
  });

  it('is refused without a choice of listed, and calls nothing', async () => {
    const unchosen: Record<string, string>[] = [{}, { listed: '' }, { listed: 'on' }];
    for (const listed of unchosen) {
      const answer = await makeInviteAction(
        START,
        form({ requestId: REQUEST, email: 'a@b.test', ...listed }),
      );
      expect(answer.problems.listed).toMatch(/Choose listed or unlisted/);
      expect(answer.values.email).toBe('a@b.test');
      expect(answer.made).toBeUndefined();
    }
    expect(social.invites.create).not.toHaveBeenCalled();
  });

  it('finds the open invite in the way of a second for the same email, and shows its control', async () => {
    social.invites.create.mockRejectedValue(
      refusal('CONFLICT', 409, 'clash', { reason: 'invite_open' }),
    );
    social.invites.list.mockResolvedValue({
      invites: [
        {
          id: INVITE,
          email: 'someone@journey.test',
          usedAt: null,
          revokedAt: null,
          revokedReason: null,
          expiresAt: '2026-12-18T12:00:00.000Z',
        },
      ],
      next: null,
    });
    const answer = await makeInviteAction(START, form(good));
    expect(answer.error).toBe('This email already has an open invite: revoke it first.');
    expect(answer.clash).toEqual({ id: INVITE, email: 'someone@journey.test' });
    expect(answer.values.email).toBe(' Someone@Journey.test ');
    expect(answer.made).toBeUndefined();
  });

  it('still says the line when that invite is not among the newest, or the list cannot be read', async () => {
    social.invites.create.mockRejectedValue(
      refusal('CONFLICT', 409, 'clash', { reason: 'invite_open' }),
    );
    social.invites.list.mockResolvedValue({ invites: [], next: null });
    expect((await makeInviteAction(START, form(good))).clash).toBeUndefined();
    social.invites.list.mockRejectedValue(refusal('SERVICE_UNAVAILABLE', 503, 'busy'));
    const answer = await makeInviteAction(START, form(good));
    expect(answer.error).toBe('This email already has an open invite: revoke it first.');
    expect(answer.clash).toBeUndefined();
  });

  it('puts a bad email under its field and keeps what was typed; "No such call" is not found', async () => {
    social.invites.create.mockRejectedValue(
      refusal('BAD_REQUEST', 400, 'refused', {
        issues: [{ path: 'email', message: 'Invalid email address' }],
      }),
    );
    const answer = await makeInviteAction(START, form({ ...good, email: 'nope' }));
    expect(answer.problems).toEqual({ email: 'Invalid email address.' });
    expect(answer.values.email).toBe('nope');
    social.invites.create.mockRejectedValue(refusal('NOT_FOUND', 404, 'No such call'));
    await expect(makeInviteAction(START, form(good))).rejects.toThrow('NOT_FOUND');
  });

  it('never carries the code in a refusal', async () => {
    social.invites.create.mockRejectedValue(
      refusal('CONFLICT', 409, 'clash', { reason: 'invite_used' }),
    );
    const answer = await makeInviteAction(START, form(good));
    expect(JSON.stringify(answer)).not.toContain('hz-');
    expect(answer.made).toBeUndefined();
  });
});

describe('revoking an invite', () => {
  it('sends the ID and the reason, and says it is done', async () => {
    social.invites.revoke.mockResolvedValue({});
    const answer = await revokeInviteAction(START, form({ id: INVITE, reason: ' sent twice ' }));
    expect(social.invites.revoke).toHaveBeenCalledWith({ id: INVITE, reason: 'sent twice' });
    expect(answer.saved).toBe('Revoked.');
  });

  it('says a claimed agent’s invite cannot be revoked, and a missing reason under its field', async () => {
    social.invites.revoke.mockRejectedValue(
      refusal('CONFLICT', 409, 'x', { reason: 'invite_claimed' }),
    );
    expect((await revokeInviteAction(START, form({ id: INVITE, reason: 'x' }))).error).toMatch(
      /has been claimed/,
    );
    social.invites.revoke.mockRejectedValue(
      refusal('BAD_REQUEST', 400, 'x', {
        issues: [{ path: 'reason', message: 'Must not be empty' }],
      }),
    );
    const answer = await revokeInviteAction(START, form({ id: INVITE, reason: '' }));
    expect(answer.problems).toEqual({ reason: 'Must not be empty.' });
  });
});

describe('changing an agent', () => {
  it('sends only the mark and limits that changed, a blank limit as the settings’ own, with the reason', async () => {
    social.agents.set.mockResolvedValue({});
    await setAgentAction(
      START,
      form({
        id: INVITE,
        house: 'on',
        'shown-house': 'false',
        postsPerDay: '',
        'shown-postsPerDay': '5',
        repliesPerHour: '9',
        'shown-repliesPerHour': '9',
        reason: 'a test',
      }),
    );
    expect(social.agents.set).toHaveBeenCalledWith({
      id: INVITE,
      changes: { house: true, postsPerDay: null },
      reason: 'a test',
    });
  });

  it('asks for something to change and a reason before calling', async () => {
    const nothing = await setAgentAction(
      START,
      form({ id: INVITE, 'shown-house': 'false', reason: 'a test' }),
    );
    expect(nothing.error).toMatch(/Nothing to change/);
    const noReason = await setAgentAction(
      START,
      form({ id: INVITE, house: 'on', 'shown-house': 'false', reason: '' }),
    );
    expect(noReason.problems.reason).toMatch(/reason is required/);
    expect(social.agents.set).not.toHaveBeenCalled();
  });
});

describe('revoking an agent’s keys', () => {
  it('sends the reason, and retires the agent only when the box is ticked', async () => {
    social.agents.revokeKeys.mockResolvedValue({});
    const plain = await revokeAgentKeysAction(START, form({ id: INVITE, reason: 'lost' }));
    expect(social.agents.revokeKeys).toHaveBeenLastCalledWith({ id: INVITE, reason: 'lost' });
    expect(plain.saved).toBe('Its keys are revoked.');
    const retired = await revokeAgentKeysAction(
      START,
      form({ id: INVITE, reason: 'lost', retire: 'on' }),
    );
    expect(social.agents.revokeKeys).toHaveBeenLastCalledWith({
      id: INVITE,
      reason: 'lost',
      retire: true,
    });
    expect(retired.saved).toBe('Its keys are revoked and it is retired.');
  });

  it('shows a refusal under the reason', async () => {
    social.agents.revokeKeys.mockRejectedValue(
      refusal('BAD_REQUEST', 400, 'x', {
        issues: [{ path: 'reason', message: 'Must not be empty' }],
      }),
    );
    const answer = await revokeAgentKeysAction(START, form({ id: INVITE, reason: '' }));
    expect(answer.problems).toEqual({ reason: 'Must not be empty.' });
  });
});

describe('a form sent again after a refused send', () => {
  const ids = (calls: { mock: { calls: unknown[][] } }, pick: (arg: never) => string) =>
    calls.mock.calls.map(([arg]) => pick(arg as never));

  it('makes two invites with two request IDs: the second never carries the saved one’s, and the refused one is retried with its own', async () => {
    social.invites.create
      .mockResolvedValueOnce({ invite: { email: 'a@b.test' }, code: CODE, message: 'm' })
      .mockRejectedValueOnce(refusal('SERVICE_UNAVAILABLE', 503, 'busy'))
      .mockResolvedValueOnce({ invite: { email: 'c@d.test' }, code: CODE, message: 'm' });
    const send = (requestId: string, email: string) =>
      form({ requestId, email, listed: 'unlisted' });
    let state = await makeInviteAction(
      START,
      send(sendId(START, 'requestId', REQUEST), 'a@b.test'),
    );
    expect(state.made).toBeDefined();
    const secondId = sendId(state, 'requestId', REQUEST);
    expect(secondId).not.toBe(REQUEST);
    state = await makeInviteAction(state, send(secondId, 'c@d.test'));
    expect(state.error).toMatch(/busy/);
    const thirdId = sendId(state, 'requestId', REQUEST);
    expect(thirdId).toBe(secondId);
    state = await makeInviteAction(state, send(thirdId, 'c@d.test'));
    expect(state.made).toBeDefined();
    const sent = ids(social.invites.create, (arg: { requestId: string }) => arg.requestId);
    expect(sent).toEqual([REQUEST, secondId, secondId]);
    expect(new Set([sent[0], sent[2]]).size).toBe(2);
  });
});

describe('an ID sent in capitals', () => {
  it('is sent on in lower case: an invite’s request, a revoked invite, an agent’s changes and keys', async () => {
    social.invites.create.mockResolvedValue({
      invite: { email: 'a@b.test' },
      code: CODE,
      message: 'm',
    });
    social.invites.revoke.mockResolvedValue({});
    social.agents.set.mockResolvedValue({});
    social.agents.revokeKeys.mockResolvedValue({});
    await makeInviteAction(
      START,
      form({ requestId: REQUEST.toUpperCase(), email: 'a@b.test', listed: 'unlisted' }),
    );
    expect(social.invites.create).toHaveBeenCalledWith(
      expect.objectContaining({ requestId: REQUEST }),
    );
    await revokeInviteAction(START, form({ id: INVITE.toUpperCase(), reason: 'x' }));
    expect(social.invites.revoke).toHaveBeenCalledWith({ id: INVITE, reason: 'x' });
    await setAgentAction(
      START,
      form({ id: INVITE.toUpperCase(), house: 'on', 'shown-house': 'false', reason: 'x' }),
    );
    expect(social.agents.set).toHaveBeenCalledWith(expect.objectContaining({ id: INVITE }));
    await revokeAgentKeysAction(START, form({ id: INVITE.toUpperCase(), reason: 'x' }));
    expect(social.agents.revokeKeys).toHaveBeenCalledWith(expect.objectContaining({ id: INVITE }));
  });
});
