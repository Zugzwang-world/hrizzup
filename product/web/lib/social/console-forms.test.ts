import { ORPCError, ValidationError } from '@orpc/server';
import { describe, expect, it } from 'vitest';
import {
  agentChanges,
  canRevoke,
  EMPTY_PAGE_CURSOR,
  FIELDS,
  field,
  fieldOfPath,
  fieldsWith,
  idField,
  inviteState,
  listedChoice,
  openInviteFor,
  problemLines,
  refusalOf,
  sentence,
  typed,
  UUID_TEXT,
} from './console-forms.ts';
import { START, sendId } from './console-state.ts';

/**
 * The social console's form rules (`console-forms.ts`): reading a form, `listed` a choice that has no default,
 * each problem in plain words under its own field, only the changes an agent form really makes, an invite's state,
 * and refusals said in words.
 */

const NOW = Date.parse('2026-11-18T12:00:00.000Z');
const STORY_ID = '019a6b3c-0001-7000-8000-000000000001';

function form(fields: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    for (const each of Array.isArray(value) ? value : [value]) data.append(name, each);
  }
  return data;
}

describe('reading a form', () => {
  it('trims fields, writes new lines as the agreement does, and treats a missing or file field as empty', () => {
    const data = form({ a: '  hello\r\nthere  ' });
    data.set('file', new Blob(['x']), 'x.txt');
    expect(field(data, 'a')).toBe('hello\nthere');
    expect(field(data, 'missing')).toBe('');
    expect(field(data, 'file')).toBe('');
    expect(typed(form({ a: ' x ', b: 'y' }))).toEqual({ a: ' x ', b: 'y' });
  });

  it('makes a sentence of a message', () => {
    expect(sentence(' must not be empty ')).toBe('Must not be empty.');
    expect(sentence('Already a sentence!')).toBe('Already a sentence!');
    expect(sentence('  ')).toBe('');
  });
});

describe('listed is a choice with no default', () => {
  it('is true or false only for the two radio values, and null for anything else', () => {
    expect(listedChoice(form({ listed: 'listed' }))).toBe(true);
    expect(listedChoice(form({ listed: 'unlisted' }))).toBe(false);
    const odd: Record<string, string>[] = [
      {},
      { listed: '' },
      { listed: 'on' },
      { listed: 'true' },
      { listed: 'LISTED' },
    ];
    for (const sent of odd) {
      expect(listedChoice(form(sent))).toBeNull();
    }
  });
});

describe('a problem in plain words', () => {
  it('finds the form’s field for a path in a call’s input', () => {
    expect(fieldOfPath('changes.postsPerDay')).toBe('postsPerDay');
    expect(fieldOfPath('reason')).toBe('reason');
    expect(fieldOfPath('')).toBe('');
    expect(fieldOfPath('/')).toBe('');
  });

  it('puts a problem under its own field, joins the problems of one field, and keeps the others as lines of their own', () => {
    const lines = problemLines(
      [
        { path: 'reason', message: 'must not be empty' },
        { path: 'reason', message: 'must not be empty' },
        { path: 'reason', message: 'is too long' },
        { path: 'elsewhere', message: 'odd' },
        { path: '', message: 'Nothing was sent' },
      ],
      new Set(['reason']),
    );
    expect(lines.problems).toEqual({ reason: 'Must not be empty. Is too long.' });
    expect(lines.loose).toEqual(['elsewhere: Odd.', 'Nothing was sent.']);
  });
});

describe('the changes an agent form makes', () => {
  it('are the mark and each limit that differ, and a blank limit is the settings’ own (null)', () => {
    expect(
      agentChanges(
        form({
          house: 'on',
          'shown-house': 'false',
          postsPerDay: '',
          'shown-postsPerDay': '5',
          repliesPerHour: '7',
          'shown-repliesPerHour': '7',
        }),
      ),
    ).toEqual({ changes: { house: true, postsPerDay: null }, problems: {} });
    expect(agentChanges(form({ 'shown-house': 'true' })).changes).toEqual({ house: false });
    expect(agentChanges(form({ 'shown-house': 'false' })).changes).toEqual({});
  });

  it('say a limit that is not a whole number under its field', () => {
    expect(
      agentChanges(form({ 'shown-house': 'false', postsPerDay: '1.5', 'shown-postsPerDay': '' })),
    ).toEqual({
      changes: {},
      problems: { postsPerDay: 'Type a whole number, or leave it blank for the settings’ own.' },
    });
  });
});

describe('an invite', () => {
  const day = 86_400_000;
  const base = {
    usedAt: null,
    revokedAt: null,
    revokedReason: null,
    expiresAt: new Date(NOW + day).toISOString(),
  };

  it('is open, used, revoked or expired', () => {
    expect(inviteState(base, NOW)).toBe('open');
    expect(inviteState({ ...base, expiresAt: new Date(NOW - 1).toISOString() }, NOW)).toBe(
      'expired',
    );
    expect(inviteState({ ...base, usedAt: '2026-11-18T10:00:00.000Z' }, NOW)).toBe('used');
    expect(
      inviteState(
        { ...base, revokedAt: '2026-11-18T10:00:00.000Z', revokedReason: 'duplicate' },
        NOW,
      ),
    ).toBe('revoked');
    expect(
      inviteState(
        { ...base, revokedAt: '2026-11-18T10:00:00.000Z', revokedReason: 'expired' },
        NOW,
      ),
    ).toBe('expired');
  });

  it('can be revoked unless it is revoked, or its agent was claimed or retired', () => {
    const agent = (state: 'waiting' | 'claimed' | 'retired') => ({
      id: STORY_ID,
      handle: 'a_b',
      state,
    });
    expect(canRevoke({ usedAt: null, revokedAt: null, agent: null })).toBe(true);
    expect(canRevoke({ usedAt: 'x', revokedAt: null, agent: agent('waiting') })).toBe(true);
    expect(canRevoke({ usedAt: 'x', revokedAt: null, agent: agent('claimed') })).toBe(false);
    expect(canRevoke({ usedAt: 'x', revokedAt: null, agent: agent('retired') })).toBe(false);
    expect(canRevoke({ usedAt: 'x', revokedAt: null, agent: null })).toBe(false);
    expect(canRevoke({ usedAt: null, revokedAt: 'x', agent: null })).toBe(false);
  });

  it('is found among the invites by its email, in either case, only while it is open', () => {
    const invite = (email: string, over: object = {}) =>
      ({ id: STORY_ID, email, ...base, ...over }) as Parameters<typeof openInviteFor>[0][number];
    const list = [
      invite('someone@journey.test', { revokedAt: 'x', revokedReason: 'no' }),
      invite('Other@journey.test'),
    ];
    expect(openInviteFor(list, ' OTHER@journey.test ', NOW)?.email).toBe('Other@journey.test');
    expect(openInviteFor(list, 'someone@journey.test', NOW)).toBeNull();
    expect(openInviteFor(list, 'nobody@journey.test', NOW)).toBeNull();
  });
});

describe('a refusal in words', () => {
  const values = { reason: 'typed' };
  const refused = (code: string, status: number, message: string, data?: unknown) =>
    new ORPCError(code, { status, message, ...(data === undefined ? {} : { data }) });

  it('is "No such call" for anyone for whom the call is no call, so the action answers not found', () => {
    expect(refusalOf(refused('NOT_FOUND', 404, 'No such call'), values, FIELDS.reason)).toBeNull();
  });

  it('says a coded conflict in its own words, keeping what was typed', () => {
    const answer = refusalOf(
      refused('CONFLICT', 409, 'clash', { reason: 'invite_open' }),
      values,
      FIELDS.invite,
    );
    expect(answer).toEqual({
      error: 'This email already has an open invite: revoke it first.',
      problems: {},
      values,
    });
  });

  it('puts a refused input’s issues under their fields, as the API words them', () => {
    const answer = refusalOf(
      refused('BAD_REQUEST', 400, 'refused', {
        issues: [
          { path: 'changes.postsPerDay', message: 'Too big' },
          { path: 'reason', message: 'Must not be empty' },
          { path: 'elsewhere', message: 'odd' },
        ],
      }),
      values,
      fieldsWith(['postsPerDay']),
    );
    expect(answer?.problems).toEqual({ postsPerDay: 'Too big.', reason: 'Must not be empty.' });
    expect(answer?.error).toBe('Not saved: see the lines under the fields. elsewhere: Odd.');
    expect(answer?.values).toBe(values);
  });

  it('reads the validator’s own issues when the API has not worded them yet', () => {
    const error = new ORPCError('BAD_REQUEST', {
      status: 400,
      message: 'refused',
      cause: new ValidationError({
        message: 'refused',
        issues: [{ message: 'Must be an email', path: ['email'] }],
      }),
    });
    expect(refusalOf(error, values, FIELDS.invite)?.problems).toEqual({
      email: 'Must be an email.',
    });
  });

  it('says a busy database, a missing record and anything else in one plain line each', () => {
    expect(refusalOf(refused('SERVICE_UNAVAILABLE', 503, 'x'), values, FIELDS.reason)?.error).toBe(
      'The database is busy. Try again in a moment.',
    );
    expect(
      refusalOf(refused('NOT_FOUND', 404, 'No such record'), values, FIELDS.reason)?.error,
    ).toBe('That one no longer exists: reload the page.');
    expect(refusalOf(refused('REFUSED', 422, 'Past the limit'), values, FIELDS.reason)?.error).toBe(
      'Past the limit.',
    );
  });

  it('throws again anything that is not the API’s own refusal', () => {
    expect(() => refusalOf(new Error('boom'), values, FIELDS.reason)).toThrow('boom');
  });
});

describe('the lists that hold no row', () => {
  it('open at a cursor no row has: a version 7 ID of the time zero', () => {
    expect(EMPTY_PAGE_CURSOR).toBe('00000000-0000-7000-8000-000000000000');
    expect(UUID_TEXT.test(EMPTY_PAGE_CURSOR)).toBe(true);
  });
});

describe('the ID a form sends next', () => {
  const FIRST = '019a6b3c-00aa-7000-8000-0000000000aa';
  const SAVED = '019a6b3c-00bb-7000-8000-0000000000bb';
  const sent = (id: string) => ({ ...START, error: 'Refused.', values: { id, requestId: id } });

  it('is the one the page rendered until a save, and a refused first send carries its own again', () => {
    expect(sendId(START, 'id', FIRST)).toBe(FIRST);
    expect(sendId(sent(FIRST), 'id', FIRST)).toBe(FIRST);
  });

  it('is the new one after a save, and stays the one a refusal after it was sent with, never the first again', () => {
    const saved = { ...START, saved: 'Saved.', nextId: SAVED };
    expect(sendId(saved, 'id', FIRST)).toBe(SAVED);
    // save, then refused (carrying the new ID it was sent with): the next send is the refused one's, not the page's first.
    const refusedAfter = sent(SAVED);
    expect(sendId(refusedAfter, 'id', FIRST)).toBe(SAVED);
    expect(sendId(refusedAfter, 'requestId', FIRST)).toBe(SAVED);
    expect(sendId(refusedAfter, 'id', FIRST)).not.toBe(FIRST);
  });
});

describe('an ID taken from a form', () => {
  it('is in lower case and trimmed, whatever case it was sent in', () => {
    expect(idField(form({ id: ` ${STORY_ID.toUpperCase()}\r\n` }), 'id')).toBe(STORY_ID);
    expect(idField(form({}), 'id')).toBe('');
    expect(UUID_TEXT.test(idField(form({ id: STORY_ID.toUpperCase() }), 'id'))).toBe(true);
  });
});
