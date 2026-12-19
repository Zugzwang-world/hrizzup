import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  allowKeyRead,
  KEY_READS_PER_MINUTE,
  keyReadLimiter,
  rateLimitHeaders,
  resetKeyReadLimiter,
} from './rate-limit.ts';

/**
 * Each API key's personal reads a minute (rate-limit.ts), with Upstash stood in for: its own library's
 * counting is Upstash's, and the limit is proven against staging's Redis on a preview (the API keys journey).
 */

const KEY_ID = '019a7b10-0000-7000-8000-00000000000a';
const NOW = 1_800_000_000_000;

const answering = (answer: { success: boolean; reset: number; remaining?: number }) => ({
  limit: vi
    .fn()
    .mockResolvedValue({ limit: 120, remaining: 0, pending: Promise.resolve(), ...answer }),
});

afterEach(() => {
  resetKeyReadLimiter();
});

describe('the reads-a-minute limit of an API key', () => {
  it('is 120 a minute', () => {
    expect(KEY_READS_PER_MINUTE).toBe(120);
  });

  it('lets a read through, counting it against the key', async () => {
    const limit = answering({ success: true, reset: NOW + 60_000, remaining: 119 });
    await expect(allowKeyRead(KEY_ID, limit, () => NOW)).resolves.toEqual({
      allowed: true,
      left: { remaining: 119, resetSeconds: 60 },
    });
    expect(limit.limit).toHaveBeenCalledWith(KEY_ID);
  });

  it("writes the IETF's RateLimit headers: the policy, what's left and when there's room", () => {
    expect(
      rateLimitHeaders('key-reads', 120, {
        allowed: true,
        left: { remaining: 119, resetSeconds: 60 },
      }),
    ).toEqual({
      'RateLimit-Policy': '"key-reads";q=120;w=60',
      RateLimit: '"key-reads";r=119;t=60',
    });
    expect(rateLimitHeaders('key-reads', 120, { allowed: false, retryAfterSeconds: 7 })).toEqual({
      'RateLimit-Policy': '"key-reads";q=120;w=60',
      RateLimit: '"key-reads";r=0;t=7',
    });
    // Where Redis didn't count the call (not set up, or failed), there's nothing to say.
    expect(rateLimitHeaders('key-reads', 120, { allowed: true })).toEqual({});
  });

  it('refuses one over the limit, with the whole seconds until the window lets it through', async () => {
    await expect(
      allowKeyRead(KEY_ID, answering({ success: false, reset: NOW + 16_200 }), () => NOW),
    ).resolves.toEqual({ allowed: false, retryAfterSeconds: 17 });
    await expect(
      allowKeyRead(KEY_ID, answering({ success: false, reset: NOW - 5 }), () => NOW),
    ).resolves.toEqual({ allowed: false, retryAfterSeconds: 1 });
  });

  it('lets the read through when Redis fails, or is not set up', async () => {
    const failing = { limit: vi.fn().mockRejectedValue(new Error('Redis is down')) };
    await expect(allowKeyRead(KEY_ID, failing, () => NOW)).resolves.toEqual({ allowed: true });
    await expect(allowKeyRead(KEY_ID, null, () => NOW)).resolves.toEqual({ allowed: true });
  });

  it("isn't made where Redis or the environment's key prefix is missing", () => {
    expect(keyReadLimiter({})).toBeNull();
    resetKeyReadLimiter();
    expect(
      keyReadLimiter({
        UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
        UPSTASH_REDIS_REST_TOKEN: 't',
      }),
    ).toBeNull();
  });

  it("keeps its keys under the environment's prefix, then what they're for", () => {
    const limiter = keyReadLimiter({
      UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 't',
      REDIS_KEY_PREFIX: 'stg',
    });
    expect((limiter as unknown as { prefix: string }).prefix).toBe('stg:rate:keyread');
    resetKeyReadLimiter();
    const slot = keyReadLimiter({
      UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 't',
      REDIS_KEY_PREFIX: 'dev:slot2',
    });
    expect((slot as unknown as { prefix: string }).prefix).toBe('dev:slot2:rate:keyread');
    resetKeyReadLimiter();
    expect(() =>
      keyReadLimiter({
        UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
        UPSTASH_REDIS_REST_TOKEN: 't',
        REDIS_KEY_PREFIX: 'prod',
      }),
    ).toThrow(/prefix/);
  });
});
