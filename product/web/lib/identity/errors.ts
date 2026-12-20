import { DatabaseBusyError } from '@hrizzup/db';
import { ORPCError } from '@orpc/server';
import { badRequest } from '@/lib/api/ground-rules.ts';
import { type DatabaseFault, faultOf } from '@/lib/social/errors.ts';

/**
 * What the database refuses, as identity's calls answer it (docs/design/pages.md, section 6.2, rule 3): one map for
 * all five calls, in the API's one format, each refusal with its reason in `data.reason` where the contract declares one.
 * An error comes out of the database with its SQLSTATE, its message and its `detail` (where a function puts a
 * machine-readable part); the same holds for an error raised when the transaction commits.
 *
 * | Database | Answer |
 * |---|---|
 * | `HZI01` taken | 409 `CONFLICT`, reason `username_taken` |
 * | `HZI01` reserved | 422 `REFUSED`, reason `username_reserved` |
 * | `HZI03` (`person_account`, `owned_accounts`, `per_day`) | 422 `REFUSED`, the detail as the reason |
 * | `HZI04` | 422 `REFUSED`, reason `email_not_confirmed` |
 * | `HZI05` | 409 `CONFLICT`, reason `stale_draft` |
 * | `HZI06` (`elements`, `element_too_big`, `page_too_big`) | 422 `REFUSED`, reason `page_full`, `element_too_big`, `page_too_big` |
 * | `HZI10` (`not_with_visitors`, `custom_later`, `removed`) | 422 `REFUSED`, the detail as the reason |
 * | `HZC01` | 409 `CONFLICT`, reason `request_reused` |
 * | `P0002` | 404 `NOT_FOUND`, "No such …" |
 * | `42501` | 403 `FORBIDDEN`, reason `role` |
 * | `22023` | 400 `BAD_REQUEST`, the database's message as one issue |
 * | the database busy | 503 `SERVICE_UNAVAILABLE` |
 *
 * Everything else is returned as it came, for the call's own error handling (a 500). Every message says what to do next.
 */

const reasoned = (status: number, code: string, message: string, reason: string) =>
  new ORPCError(code, { status, message, data: { reason } });

const plain = (status: number, code: string, message: string) =>
  new ORPCError(code, { status, message });

/** "No such …", in the database's own words when it gives them, else a plain one. */
function notFound(fault: DatabaseFault): ORPCError<string, unknown> {
  const own = /^No such [a-z ]{1,40}$/i.test(fault.message);
  return plain(404, 'NOT_FOUND', own ? fault.message : 'Not found');
}

/** How long to wait, from a function's `hint` (seconds), as words; nothing when it gives none. */
function waitIn(hint: string | undefined): string {
  const seconds = Number(hint);
  if (!Number.isInteger(seconds) || seconds < 1) return '';
  if (seconds >= 3600) {
    const hours = Math.ceil(seconds / 3600);
    return `: try again in about ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  const minutes = Math.ceil(seconds / 60);
  return `: try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
}

const ACCOUNT_LIMIT: Record<string, (fault: DatabaseFault) => string> = {
  person_account: () =>
    'You already have a personal account: make a business or an organisation instead',
  owned_accounts: () => 'You own as many business and organisation accounts as you may',
  per_day: (fault) => `You have made as many accounts as you may today${waitIn(fault.hint)}`,
};

const PAGE_LIMIT: Record<string, { reason: string; message: string }> = {
  elements: {
    reason: 'page_full',
    message: 'This page holds as many elements as it may: remove one first',
  },
  links: {
    reason: 'page_full',
    message: 'This page has as many links as it may: remove one first',
  },
  element_too_big: {
    reason: 'element_too_big',
    message: "This element's settings are too big: shorten them",
  },
  page_too_big: {
    reason: 'page_too_big',
    message: 'This page is too big to publish: remove or shorten some elements',
  },
};

const ELEMENT_REFUSAL: Record<string, string> = {
  not_with_visitors:
    'An element that works with visitors is not available yet: use for_you or for_visitors',
  custom_later: 'Custom elements are not available yet: use an element of the library',
  removed: 'This element was removed: add it again',
};

const SHARED: Record<string, (fault: DatabaseFault) => ORPCError<string, unknown> | undefined> = {
  HZI01: (fault) =>
    fault.detail === 'reserved'
      ? reasoned(
          422,
          'REFUSED',
          "That username isn't available: choose another",
          'username_reserved',
        )
      : reasoned(409, 'CONFLICT', 'That username is taken: choose another', 'username_taken'),
  HZI03: (fault) => {
    const reason = fault.detail ?? '';
    const message = ACCOUNT_LIMIT[reason];
    return message === undefined ? undefined : reasoned(422, 'REFUSED', message(fault), reason);
  },
  HZI04: () =>
    reasoned(422, 'REFUSED', 'Confirm your email first, then try again', 'email_not_confirmed'),
  HZI05: () =>
    reasoned(
      409,
      'CONFLICT',
      'Someone changed this page since you looked: reload it, then try again',
      'stale_draft',
    ),
  HZI06: (fault) => {
    const found = PAGE_LIMIT[fault.detail ?? ''];
    return found === undefined ? undefined : reasoned(422, 'REFUSED', found.message, found.reason);
  },
  HZI10: (fault) => {
    const message = ELEMENT_REFUSAL[fault.detail ?? ''];
    return message === undefined
      ? undefined
      : reasoned(422, 'REFUSED', message, fault.detail ?? '');
  },
  HZC01: () =>
    reasoned(
      409,
      'CONFLICT',
      'This request ID was already used for a different request: make a new one',
      'request_reused',
    ),
  P0002: (fault) => notFound(fault),
  '42501': () =>
    reasoned(403, 'FORBIDDEN', 'This is not yours to change: you need a role that may', 'role'),
  '22023': (fault) => badRequest(fault.message, [{ path: '', message: fault.message }]),
};

/**
 * A database fault as identity's answer, or the error as it came when it isn't one the database raised or this map doesn't
 * know. An error that is already the API's (`ORPCError`) is left alone, and a busy database (`DatabaseBusyError`, from
 * `@hrizzup/db`) is a 503 "try again".
 */
export function identityError(error: unknown): unknown {
  if (error instanceof ORPCError) return error;
  if (error instanceof DatabaseBusyError) {
    return plain(503, 'SERVICE_UNAVAILABLE', 'The database is busy: try again');
  }
  const fault = faultOf(error);
  if (fault === null) return error;
  return SHARED[fault.code]?.(fault) ?? error;
}
