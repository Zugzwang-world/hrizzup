import { redisKey } from '@hrizzup/core';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { ipAddress, waitUntil } from '@vercel/functions';
import type { Allowance } from '@/lib/api/rate-limit.ts';
import { signature } from './secret.ts';

/**
 * How often somebody may do something in the builder, counted in Redis over a sliding window
 * (`stg:rate:shelf-address:<who>:<n>`; each key ends on its own). Never the only guard: where Redis isn't set up, is slow or fails,
 * the call goes on, unless it `mustCount`: it asks somebody else's server for something, and nothing else would stop it.
 */
export type Often = { most: number; seconds: number; mustCount?: true };

const REDIS_TIMEOUT_MS = 1000;
type Env = Readonly<Record<string, string | undefined>>;
export type Limiter = Pick<Ratelimit, 'limit'>;

const made = new Map<string, Limiter | null>();

/** The counter for one purpose, made once; null where Redis isn't set up. */
export function limiterFor(purpose: string, { most, seconds }: Often, env: Env = process.env) {
  const known = made.get(purpose);
  if (known !== undefined) return known;
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;
  const prefix = env.REDIS_KEY_PREFIX;
  const limiter =
    url && token && prefix
      ? new Ratelimit({
          redis: new Redis({ url, token, enableAutoPipelining: true, retry: false }),
          limiter: Ratelimit.slidingWindow(most, `${seconds} s`),
          prefix: redisKey(prefix, 'rate', purpose),
          timeout: REDIS_TIMEOUT_MS,
          analytics: false,
        })
      : null;
  made.set(purpose, limiter);
  return limiter;
}

/** Whether `who` may do it once more now; if not, in how many seconds. `who` is never personal: use `visitor`. */
export async function allow(
  purpose: string,
  who: string,
  often: Often,
  limiter: Limiter | null = limiterFor(purpose, often),
): Promise<Allowance> {
  if (!limiter) return { allowed: true };
  try {
    const answer = await limiter.limit(who);
    waitUntil(answer.pending);
    if (answer.success && !(often.mustCount && answer.reason === 'timeout'))
      return { allowed: true };
    const wait = Math.ceil((answer.reset - Date.now()) / 1000);
    return { allowed: false, retryAfterSeconds: Math.max(1, wait) };
  } catch {
    return often.mustCount ? { allowed: false, retryAfterSeconds: 60 } : { allowed: true };
  }
}

/** Where a request comes from, as an ID nobody can turn back into the address. Without an address (never on Vercel) all share one. */
export const visitor = (headers: Headers): string =>
  signature('visitor', ipAddress(headers) ?? 'unknown')
    .toString('base64url')
    .slice(0, 32);
