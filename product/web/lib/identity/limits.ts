import { redisKey } from '@hrizzup/core';
import { ORPCError } from '@orpc/server';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import type { Allowance } from '@/lib/api/rate-limit.ts';
import { count } from '@/lib/social/limits.ts';

/**
 * The limits of identity's calls (docs/design/pages.md, section 6.2, rule 5), each a sliding window in Upstash Redis in the
 * house limiter's shape (`lib/social/limits.ts`): Upstash's own library, one script a call, a one-second timeout, no analytics,
 * and failing open when Redis is slow or fails or isn't set up (the database holds every rule that matters).
 *
 * | Limit | Allowance | Counted by | Keys |
 * |---|---|---|---|
 * | every identity call | 120 a minute | the signed-in user's ID | `stg:rate:identity-write:<user ID>:<n>` |
 * | publish | 10 a minute | the signed-in user's ID | `stg:rate:identity-publish:<user ID>:<n>` |
 *
 * Both count the signed-in user, the only ID known before any read that a caller can't choose: a page or an account ID taken
 * from the request would let anyone signed in spend another page's limit. A user's publishes therefore share their 10 a minute
 * across every account they run, which suits what the limit protects: Vercel's purge budget is the team's, and one user is who
 * could use it up. (`identity-name-check` waits for a name-check call, in P2.)
 *
 * A refusal is a 429 `TOO_MANY_REQUESTS` with `data: { reason, retryAfterSeconds }` and a `Retry-After` header, and every
 * answer sends the `RateLimit-Policy` and `RateLimit` headers the other limits send.
 */

/** The limits, by name: what Redis keys them (`rate:<purpose>`), the policy's name, the reason a 429 gives, and the allowance. */
export const LIMITS = {
  'identity-write': {
    purpose: 'identity-write',
    policy: 'identity-writes',
    reason: 'identity_write',
    count: 120,
    seconds: 60,
  },
  'identity-publish': {
    purpose: 'identity-publish',
    policy: 'identity-publishes',
    reason: 'identity_publish',
    count: 10,
    seconds: 60,
  },
} as const;

export type LimitName = keyof typeof LIMITS;

/** How long a limit waits for Redis before letting the call through. */
const REDIS_TIMEOUT_MS = 1000;

type Env = Readonly<Record<string, string | undefined>>;
type Counter = Pick<Ratelimit, 'limit' | 'getRemaining'>;

const made = new Map<LimitName, Ratelimit>();

/**
 * The limiter of a limit, made once; null where Redis isn't set up (this Mac with no address, a check with none).
 * `redis` is for tests, to see the keys a limit writes.
 */
export function limiterOf(
  name: LimitName,
  env: Env = process.env,
  redis?: Redis,
): Ratelimit | null {
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const prefix = env.REDIS_KEY_PREFIX;
  if (!redis && (!url || !token || !prefix)) return null;
  const held = made.get(name);
  if (held) return held;
  const { purpose, count: perWindow, seconds } = LIMITS[name];
  const limiter = new Ratelimit({
    redis:
      redis ??
      new Redis({ url: url ?? '', token: token ?? '', enableAutoPipelining: true, retry: false }),
    limiter: Ratelimit.slidingWindow(perWindow, `${seconds} s`),
    prefix: redisKey(prefix ?? '', 'rate', purpose),
    timeout: REDIS_TIMEOUT_MS,
    analytics: false,
  });
  made.set(name, limiter);
  return limiter;
}

/** Forgets the limiters, so the next call makes them again from the environment (for tests). */
export function resetLimits(): void {
  made.clear();
}

/** Counts one call of the signed-in user `userId` against `name`; where it can't be counted, lets it through. */
export function allowIdentity(
  name: LimitName,
  userId: string,
  limit: Counter | null = limiterOf(name),
  now?: () => number,
): Promise<Allowance> {
  return count(userId, limit, now);
}

/** The `RateLimit-Policy` and `RateLimit` headers of a limit's allowance, as the other limits send them. */
export function limitHeaders(name: LimitName, allowance: Allowance): Record<string, string> {
  const { policy, count: perWindow, seconds } = LIMITS[name];
  const described = `"${policy}";q=${perWindow};w=${seconds}`;
  if (!allowance.allowed) {
    return {
      'RateLimit-Policy': described,
      RateLimit: `"${policy}";r=0;t=${allowance.retryAfterSeconds}`,
    };
  }
  if (!allowance.left) return {};
  return {
    'RateLimit-Policy': described,
    RateLimit: `"${policy}";r=${allowance.left.remaining};t=${allowance.left.resetSeconds}`,
  };
}

/**
 * Sets a limit's headers on the response, and refuses (429, with `Retry-After`, in the body too) when the allowance says so.
 */
export function enforce(name: LimitName, allowance: Allowance, responseHeaders?: Headers): void {
  for (const [header, value] of Object.entries(limitHeaders(name, allowance))) {
    responseHeaders?.set(header, value);
  }
  if (allowance.allowed) return;
  responseHeaders?.set('Retry-After', String(allowance.retryAfterSeconds));
  throw new ORPCError('TOO_MANY_REQUESTS', {
    status: 429,
    message: 'Too many requests: try again in a moment',
    data: { reason: LIMITS[name].reason, retryAfterSeconds: allowance.retryAfterSeconds },
  });
}
