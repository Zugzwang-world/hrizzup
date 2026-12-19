import { redisKey } from '@hrizzup/core';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { waitUntil } from '@vercel/functions';

/**
 * Each bot's API key's personal reads per minute (PLAN.md step 3.5a): who it is. (The trades' limit, per
 * signed-in account, went with the trading calls in the reset of 19 December 2026.) Vercel's firewall limits
 * each address on top (`infra/vercel/firewall.json`: 60 requests a minute to the typed API).
 *
 * - **A sliding window,** with Upstash's own library (`@upstash/ratelimit`): one script per call,
 *   which reads and counts in one trip (blueprint section 14, rule 3).
 * - **Keys follow the rules:** they start with the environment's prefix (`REDIS_KEY_PREFIX`), then
 *   what they're for, then the key's ID, never anything personal: `stg:rate:keyread:<key ID>:<n>`;
 *   each expires on its own, two windows and a second after it was made.
 * - **Never the only guard:** if Redis is slow (over a second) or fails, the read goes on; where
 *   Redis isn't set up (a check with no keys), there's no limit at all.
 */

/** At most this many personal reads a minute, for each API key (the website and the app have none). */
export const KEY_READS_PER_MINUTE = 120;

/** How long the limiter waits for Redis before letting a read through. */
const REDIS_TIMEOUT_MS = 1000;

/**
 * Whether a call may go on, and, when Redis counted it, what's left: how many more this window allows
 * and the seconds until the window has room again (for the `RateLimit` headers).
 */
export type Allowance =
  | { allowed: true; left?: { remaining: number; resetSeconds: number } }
  | { allowed: false; retryAfterSeconds: number };

type Env = Readonly<Record<string, string | undefined>>;

let readLimiter: Ratelimit | null | undefined;

/** A sliding-window limiter of `perMinute`, its keys under `rate:<purpose>`; null without Redis. */
function makeLimiter(env: Env, perMinute: number, purpose: string): Ratelimit | null {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const prefix = env.REDIS_KEY_PREFIX;
  if (!url || !token || !prefix) return null;
  return new Ratelimit({
    redis: new Redis({ url, token, enableAutoPipelining: true, retry: false }),
    limiter: Ratelimit.slidingWindow(perMinute, '60 s'),
    prefix: redisKey(prefix, 'rate', purpose),
    timeout: REDIS_TIMEOUT_MS,
    analytics: false,
  });
}

/** The API keys' reads limiter, made once: `stg:rate:keyread:<key ID>:<n>`. */
export function keyReadLimiter(env: Env = process.env): Ratelimit | null {
  if (readLimiter === undefined) readLimiter = makeLimiter(env, KEY_READS_PER_MINUTE, 'keyread');
  return readLimiter;
}

/** Forgets the limiter, so the next call makes it again from the environment (for tests). */
export function resetKeyReadLimiter(): void {
  readLimiter = undefined;
}

/** Whether the API key `keyId` may make another personal read now; counted when it's allowed. */
export function allowKeyRead(
  keyId: string,
  limit: Pick<Ratelimit, 'limit'> | null = keyReadLimiter(),
  now: () => number = Date.now,
): Promise<Allowance> {
  return allow(keyId, limit, now);
}

async function allow(
  id: string,
  limit: Pick<Ratelimit, 'limit'> | null,
  now: () => number,
): Promise<Allowance> {
  if (!limit) return { allowed: true };
  try {
    const answer = await limit.limit(id);
    waitUntil(answer.pending);
    const resetSeconds = Math.max(1, Math.ceil((answer.reset - now()) / 1000));
    if (answer.success) {
      return { allowed: true, left: { remaining: Math.max(0, answer.remaining), resetSeconds } };
    }
    return { allowed: false, retryAfterSeconds: resetSeconds };
  } catch {
    // Redis failed: the read goes on.
    return { allowed: true };
  }
}

/**
 * The IETF's `RateLimit-Policy` and `RateLimit` headers (draft-ietf-httpapi-ratelimit-headers), so a
 * bot can pace itself: the limit's name, how many a window allows (`q`) and the window in seconds
 * (`w`); then how many are left (`r`) and the seconds until there's room again (`t`).
 */
export function rateLimitHeaders(
  name: 'key-reads',
  perMinute: number,
  allowance: Allowance,
): Record<string, string> {
  const policy = `"${name}";q=${perMinute};w=60`;
  if (!allowance.allowed) {
    return {
      'RateLimit-Policy': policy,
      RateLimit: `"${name}";r=0;t=${allowance.retryAfterSeconds}`,
    };
  }
  if (!allowance.left) return {};
  return {
    'RateLimit-Policy': policy,
    RateLimit: `"${name}";r=${allowance.left.remaining};t=${allowance.left.resetSeconds}`,
  };
}
