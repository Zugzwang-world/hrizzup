import { ORPCError } from '@orpc/server';
import type { Redis } from '@upstash/redis';
import { afterEach, describe, expect, it } from 'vitest';
import { allowIdentity, enforce, LIMITS, limiterOf, limitHeaders, resetLimits } from './limits.ts';

/**
 * Identity's two limits (design, test T16, section 6.2 rule 5): what each allows and counts by, the keys they write in
 * Redis, that each fails open, and what a refusal answers. Redis is stood in for: a counter that answers as the limiter's
 * script would, or a client that only shows the keys it is given.
 */

const USER = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e99';
const ENV = {
  UPSTASH_REDIS_REST_URL: 'https://redis.limits.test',
  UPSTASH_REDIS_REST_TOKEN: 'test-token',
  REDIS_KEY_PREFIX: 'stg',
};

afterEach(() => resetLimits());

/** A limiter's stand-in: answers what it is told and records the identifiers it was asked about. */
function counter(
  answer: { success?: boolean; remaining?: number; reset?: number } = {},
  failing = false,
) {
  const asked: string[] = [];
  return {
    asked,
    limit: {
      async limit(id: string) {
        asked.push(id);
        if (failing) throw new Error('Redis is down');
        return {
          success: answer.success ?? true,
          limit: 120,
          remaining: answer.remaining ?? 119,
          reset: answer.reset ?? 1_700_000_030_000,
          pending: Promise.resolve(),
        };
      },
      async getRemaining() {
        throw new Error('never asked');
      },
    } as never,
  };
}
const NOW = () => 1_700_000_000_000;

describe('identity’s limits', () => {
  it('are every call 120 a minute and publish 10 a minute, each by the signed-in user', () => {
    expect(LIMITS).toEqual({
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
    });
  });

  it('count the id they are given, and say what is left, as the other limits do', async () => {
    const write = counter({ remaining: 100 });
    await expect(allowIdentity('identity-write', USER, write.limit, NOW)).resolves.toEqual({
      allowed: true,
      left: { remaining: 100, resetSeconds: 30 },
    });
    expect(write.asked).toEqual([USER]);
  });

  it('refuse past the limit, with the seconds to wait', async () => {
    const full = counter({ success: false, remaining: 0 });
    await expect(allowIdentity('identity-publish', USER, full.limit, NOW)).resolves.toEqual({
      allowed: false,
      retryAfterSeconds: 30,
    });
  });

  it('fail open when Redis fails, and are no limit at all with no limiter', async () => {
    const broken = counter({}, true);
    await expect(allowIdentity('identity-write', USER, broken.limit, NOW)).resolves.toEqual({
      allowed: true,
    });
    await expect(allowIdentity('identity-publish', USER, null, NOW)).resolves.toEqual({
      allowed: true,
    });
  });

  it('have no limiter where Redis isn’t set up, and one where it is', () => {
    for (const missing of [
      'UPSTASH_REDIS_REST_URL',
      'UPSTASH_REDIS_REST_TOKEN',
      'REDIS_KEY_PREFIX',
    ]) {
      for (const name of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
        expect(limiterOf(name, { ...ENV, [missing]: undefined }), `${name} ${missing}`).toBeNull();
        resetLimits();
      }
    }
    for (const name of Object.keys(LIMITS) as (keyof typeof LIMITS)[]) {
      expect(limiterOf(name, ENV), name).not.toBeNull();
      resetLimits();
    }
  });
});

describe('the keys in Redis', () => {
  /** A client that shows the keys it is given, then fails, so the limiter opens. */
  function showing() {
    const seen: string[] = [];
    const redis = {
      evalsha: async (_hash: string, keys: string[]) => {
        seen.push(...keys);
        throw new Error('stop');
      },
    } as unknown as Redis;
    return { redis, seen };
  }

  it.each([
    ['identity-write', 'stg:rate:identity-write'],
    ['identity-publish', 'stg:rate:identity-publish'],
  ] as const)(
    '%s: the environment, its own name, then only the signed-in user’s ID, then a window',
    async (name, prefix) => {
      const { redis, seen } = showing();
      const limiter = limiterOf(name, ENV, redis);
      expect(limiter).not.toBeNull();
      await allowIdentity(name, USER, limiter);
      expect(seen.length).toBeGreaterThan(0);
      for (const key of seen) {
        expect(key).toMatch(new RegExp(`^${prefix}:${USER.replaceAll('-', '\\-')}:\\d+$`));
      }
    },
  );

  it('start with the preview’s and this Mac’s own prefix, so no environment counts another’s', async () => {
    for (const [prefix, expected] of [
      ['pre', 'pre:rate:identity-write'],
      ['dev:slot2', 'dev:slot2:rate:identity-write'],
    ] as const) {
      const { redis, seen } = showing();
      await allowIdentity(
        'identity-write',
        USER,
        limiterOf('identity-write', { ...ENV, REDIS_KEY_PREFIX: prefix }, redis),
      );
      expect(seen[0]?.startsWith(`${expected}:`)).toBe(true);
      resetLimits();
    }
  });
});

describe('a refusal', () => {
  it('is a 429 with the limit’s reason and the seconds to wait, and a Retry-After', () => {
    const headers = new Headers();
    let thrown: unknown;
    try {
      enforce('identity-publish', { allowed: false, retryAfterSeconds: 12 }, headers);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(ORPCError);
    expect(thrown).toMatchObject({
      code: 'TOO_MANY_REQUESTS',
      status: 429,
      data: { reason: 'identity_publish', retryAfterSeconds: 12 },
    });
    expect(headers.get('Retry-After')).toBe('12');
    expect(headers.get('RateLimit-Policy')).toBe('"identity-publishes";q=10;w=60');
    expect(headers.get('RateLimit')).toBe('"identity-publishes";r=0;t=12');
  });

  it('names the write limit for the write limit', () => {
    expect(() => enforce('identity-write', { allowed: false, retryAfterSeconds: 1 })).toThrow(
      expect.objectContaining({ data: { reason: 'identity_write', retryAfterSeconds: 1 } }),
    );
  });

  it('sends what is left when it is allowed, and nothing when nothing was counted', () => {
    const headers = new Headers();
    enforce('identity-write', { allowed: true, left: { remaining: 7, resetSeconds: 20 } }, headers);
    expect(headers.get('RateLimit-Policy')).toBe('"identity-writes";q=120;w=60');
    expect(headers.get('RateLimit')).toBe('"identity-writes";r=7;t=20');
    expect(limitHeaders('identity-write', { allowed: true })).toEqual({});
  });
});
