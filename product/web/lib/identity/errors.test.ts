import { DatabaseBusyError } from '@hrizzup/db';
import { ORPCError } from '@orpc/server';
import { describe, expect, it } from 'vitest';
import { identityError } from './errors.ts';

/**
 * What the database refuses, as identity's calls answer it (design, test T11 and section 6.2, rule 3): each refusal gives its
 * declared error, with its reason where the contract declares one, in the API's one format.
 */

type Fault = { code: string; message: string; detail?: string; hint?: string };
const fault = (
  code: string,
  detail?: string,
  message = 'The database says no',
  hint?: string,
): Fault => ({
  code,
  message,
  ...(detail === undefined ? {} : { detail }),
  ...(hint === undefined ? {} : { hint }),
});

/** An error as the `pg` driver raises it: a plain `Error` carrying `code`, `detail` and the rest. */
const raised = (f: Fault) => Object.assign(new Error(f.message), f);

function answer(f: Fault) {
  const mapped = identityError(raised(f));
  expect(mapped, JSON.stringify(f)).toBeInstanceOf(ORPCError);
  const { code, status, data, message } = mapped as ORPCError<string, unknown>;
  return { code, status, data, message };
}

describe('the usernames', () => {
  it('HZI01 taken is 409 `username_taken`', () => {
    expect(answer(fault('HZI01', 'taken'))).toMatchObject({
      code: 'CONFLICT',
      status: 409,
      data: { reason: 'username_taken' },
    });
  });

  it('HZI01 reserved is 422 `username_reserved`', () => {
    expect(answer(fault('HZI01', 'reserved'))).toMatchObject({
      code: 'REFUSED',
      status: 422,
      data: { reason: 'username_reserved' },
    });
  });
});

describe('the limits on making accounts', () => {
  it.each(['person_account', 'owned_accounts', 'per_day'])(
    'HZI03 %s is 422 with that reason',
    (detail) => {
      expect(answer(fault('HZI03', detail, 'x', '3600'))).toMatchObject({
        code: 'REFUSED',
        status: 422,
        data: { reason: detail },
      });
    },
  );

  it('HZI03 per_day says how long to wait, in words', () => {
    expect(answer(fault('HZI03', 'per_day', 'x', '5400')).message).toMatch(/about 2 hours/);
    expect(answer(fault('HZI03', 'per_day', 'x', '600')).message).toMatch(/in 10 minutes/);
    expect(answer(fault('HZI03', 'per_day', 'x', '3600')).message).toMatch(/about 1 hour$/);
    expect(answer(fault('HZI03', 'per_day')).message).not.toMatch(/try again in/);
  });

  it('HZI04 is 422 `email_not_confirmed`', () => {
    expect(answer(fault('HZI04'))).toMatchObject({
      code: 'REFUSED',
      status: 422,
      data: { reason: 'email_not_confirmed' },
    });
  });
});

describe('a page’s limits and a stale draft', () => {
  it('HZI05 is 409 `stale_draft`', () => {
    expect(answer(fault('HZI05', '7'))).toMatchObject({
      code: 'CONFLICT',
      status: 409,
      data: { reason: 'stale_draft' },
    });
  });

  it.each([
    ['elements', 'page_full'],
    ['links', 'page_full'],
    ['element_too_big', 'element_too_big'],
    ['page_too_big', 'page_too_big'],
  ])('HZI06 %s is 422 `%s`', (detail, reason) => {
    expect(answer(fault('HZI06', detail))).toMatchObject({
      code: 'REFUSED',
      status: 422,
      data: { reason },
    });
  });

  it.each(['not_with_visitors', 'custom_later', 'removed'])(
    'HZI10 %s is 422 with its detail as the reason',
    (detail) => {
      expect(answer(fault('HZI10', detail))).toMatchObject({
        code: 'REFUSED',
        status: 422,
        data: { reason: detail },
      });
    },
  );
});

describe('a request ID used for another request', () => {
  it('HZC01 is 409 `request_reused`, in the words social gives its own', () => {
    expect(answer(fault('HZC01'))).toEqual({
      code: 'CONFLICT',
      status: 409,
      data: { reason: 'request_reused' },
      message: 'This request ID was already used for a different request: make a new one',
    });
  });
});

describe('what isn’t there, what isn’t yours, and what isn’t valid', () => {
  it('P0002 is 404, in the database’s own words when it gives them', () => {
    expect(answer(fault('P0002', undefined, 'No such page'))).toMatchObject({
      code: 'NOT_FOUND',
      status: 404,
      message: 'No such page',
    });
    expect(answer(fault('P0002', undefined, 'No such element'))).toMatchObject({
      message: 'No such element',
    });
    expect(answer(fault('P0002', undefined, 'relation "x" is missing for user 42')).message).toBe(
      'Not found',
    );
  });

  it('42501 is 403 `role`', () => {
    expect(answer(fault('42501'))).toMatchObject({
      code: 'FORBIDDEN',
      status: 403,
      data: { reason: 'role' },
    });
  });

  it('22023 is 400, the database’s message as one issue for the whole input', () => {
    expect(
      answer(fault('22023', undefined, 'A display name is one line of at most 80 characters')),
    ).toEqual({
      code: 'BAD_REQUEST',
      status: 400,
      message: 'A display name is one line of at most 80 characters',
      data: {
        issues: [{ path: '', message: 'A display name is one line of at most 80 characters' }],
      },
    });
  });
});

describe('what it leaves alone', () => {
  it('turns a busy database into 503, and leaves an API error as it is', () => {
    expect(identityError(new DatabaseBusyError())).toMatchObject({
      code: 'SERVICE_UNAVAILABLE',
      status: 503,
    });
    const already = new ORPCError('NOT_FOUND', { status: 404, message: 'No such call' });
    expect(identityError(already)).toBe(already);
  });

  it('gives back a code it does not know, and an error that is not the database’s, as they came', () => {
    const unknown = raised(fault('XX000'));
    expect(identityError(unknown)).toBe(unknown);
    const plain = new Error('boom');
    expect(identityError(plain)).toBe(plain);
    expect(identityError('text')).toBe('text');
    expect(identityError(null)).toBe(null);
  });

  it('gives back an HZI03 or HZI06 or HZI10 with a detail it does not know, so a new one is never mislabelled', () => {
    for (const f of [
      fault('HZI03', 'new_limit'),
      fault('HZI06', 'new_limit'),
      fault('HZI10', 'new_kind'),
    ]) {
      const unknown = raised(f);
      expect(identityError(unknown)).toBe(unknown);
    }
  });

  it('never names a social code as its own: HZS27 is not identity’s request reuse', () => {
    const social = raised(fault('HZS27'));
    expect(identityError(social)).toBe(social);
  });
});
