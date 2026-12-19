import type { KeyScope } from '@hrizzup/api';
import { DatabaseBusyError } from '@hrizzup/db';
import { ORPCError } from '@orpc/server';
import type { Pool } from 'pg';
import { database } from '@/lib/db.ts';
import { apiKeysEnabled } from '@/lib/env.ts';
import { type SignedIn, signedIn } from './context.ts';
import { type Credential, credentialOf } from './credential.ts';
import { type FoundKey, findKey } from './keys.ts';
import { allowKeyRead, KEY_READS_PER_MINUTE, rateLimitHeaders } from './rate-limit.ts';

/**
 * Who is making a personal call in the website's API, and with which key, if any (PLAN.md step
 * 3.5a): the signed-in person, or a bot's API key.
 *
 * - Not signed in: 401.
 * - A bot's API key: one that isn't valid (never made, revoked, or production's, before launch) is
 *   401; any key on the keys' own calls, which need a signed-in session, is 403 `FORBIDDEN`; more
 *   than its personal reads a minute is 429 with `Retry-After`. A key made as `trade` before the
 *   reset of 19 December 2026 is a read-only key now, and works wherever a read key does.
 * - An agent's posting key (social, docs/social/build.md section 7.14) works only on social's own calls
 *   (`lib/social/callers.ts`): here it is 401 on a personal read, as a key this call doesn't take.
 * - A busy database: 503.
 */

/** A database call's refusal for a busy database, as the API's answer (503); anything else as it came. */
export function busyAsUnavailable(error: unknown): unknown {
  if (error instanceof DatabaseBusyError) {
    return new ORPCError('SERVICE_UNAVAILABLE', {
      status: 503,
      message: 'The database is busy: try again',
    });
  }
  return error;
}

/** Runs one database call, turning a busy database into the API's 503. */
export async function databaseCall<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    throw busyAsUnavailable(error);
  }
}

/** The database pool, or "not set up here" (503) where it isn't. */
export function databasePool(): Pick<Pool, 'connect'> {
  const pool = database();
  if (!pool) {
    throw new ORPCError('SERVICE_UNAVAILABLE', {
      status: 503,
      message: 'The database is not set up here',
    });
  }
  return pool;
}

/** Who is making a personal call, and with which API key, if any. */
export type Person = SignedIn & { key: { id: string; scope: KeyScope } | null };

/**
 * What a call needs of whoever makes it: `session`, someone signed in on the website or in the app
 * (the keys' own calls); `read`, that or any live API key (personal reads).
 */
export type Need = 'session' | 'read';

const notSignedIn = () => new ORPCError('UNAUTHORIZED', { status: 401, message: 'Not signed in' });
const badKey = (message: string) => new ORPCError('UNAUTHORIZED', { status: 401, message });

/** The live key a request carries (it must carry one: `credential` is a key's, valid or not), or its 401. */
async function liveKey(credential: Extract<Credential, { kind: 'key' | 'bad-key' }>) {
  if (!apiKeysEnabled()) throw badKey('API keys work only on staging until launch');
  const found =
    credential.kind === 'key'
      ? await databaseCall(() => findKey(databasePool(), credential.text))
      : null;
  if (!found) throw badKey("This API key isn't valid: it may have been revoked");
  return found;
}

/**
 * The kind of the live key a request carries: `read`, `trade` (made before the reset, read-only now)
 * or `post` (an agent's), refused as `person` refuses a key that isn't valid (401): never made,
 * revoked, malformed, or production's, before launch. For the MCP server, which shows each kind its
 * own tools.
 */
export async function keyAccess(headers: Headers): Promise<FoundKey['kind']> {
  const credential = credentialOf(headers);
  if (credential.kind !== 'key' && credential.kind !== 'bad-key') {
    throw badKey('This needs an API key: Authorization: Bearer <key>');
  }
  return (await liveKey(credential)).kind;
}

/**
 * The person making a personal call: from their session, or from a bot's API key when the request
 * carries one (and then only from the key). Refused as the call's need says (see above). An agent's
 * posting key is no one's account: a personal read is refused as a key this call doesn't take (401).
 */
export async function person(headers: Headers, need: Need = 'session'): Promise<Person> {
  const credential = credentialOf(headers);
  if (credential.kind !== 'key' && credential.kind !== 'bad-key') {
    const user = await signedIn(headers);
    if (!user) throw notSignedIn();
    return { ...user, key: null };
  }
  if (need === 'session') {
    throw new ORPCError('FORBIDDEN', {
      status: 403,
      message: 'Keys are made and revoked only when signed in on the website, never with a key',
    });
  }
  const found = await liveKey(credential);
  if (found.kind === 'post') {
    throw badKey("A posting key works only on social's calls: use a read key here");
  }
  return {
    id: found.userId,
    email: null,
    name: null,
    provider: null,
    testAccount: false,
    key: { id: found.id, scope: found.kind },
  };
}

/**
 * Counts one personal read against an API key's reads a minute, or refuses it (429) with the
 * seconds to wait, also sent as `Retry-After`. The website's and the app's own reads aren't counted.
 */
export async function withinReadLimit(who: Person, responseHeaders?: Headers): Promise<void> {
  if (!who.key) return;
  const allowance = await allowKeyRead(who.key.id);
  for (const [name, value] of Object.entries(
    rateLimitHeaders('key-reads', KEY_READS_PER_MINUTE, allowance),
  )) {
    responseHeaders?.set(name, value);
  }
  if (allowance.allowed) return;
  responseHeaders?.set('Retry-After', String(allowance.retryAfterSeconds));
  throw new ORPCError('TOO_MANY_REQUESTS', {
    status: 429,
    message: 'Too many reads with this key: try again in a moment',
    data: { retryAfterSeconds: allowance.retryAfterSeconds },
  });
}
