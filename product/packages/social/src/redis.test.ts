import { describe, expect, it } from 'vitest';
import { socialRedis } from './redis.ts';

const HASH = 'ab'.repeat(32);

describe('the Redis keys of the keys and agents code', () => {
  it("is one key's copy, named by its hash and starting with the environment", () => {
    expect(Object.keys(socialRedis)).toEqual(['keyCopy']);
    expect(socialRedis.keyCopy.key('stg', HASH)).toBe(`stg:key:v2:${HASH}`);
    expect(socialRedis.keyCopy.key('pre', HASH)).toBe(`pre:key:v2:${HASH}`);
    expect(socialRedis.keyCopy.key('dev:slot2', HASH)).toBe(`dev:slot2:key:v2:${HASH}`);
  });

  it('lives a whole number of seconds, so no key is ever written without an expiry', () => {
    expect(socialRedis.keyCopy.seconds).toBe(60);
    expect(Number.isInteger(socialRedis.keyCopy.seconds)).toBe(true);
  });

  it('refuses an environment that is not one', () => {
    expect(() => socialRedis.keyCopy.key('prod', HASH)).toThrow(/prefix/);
    expect(() => socialRedis.keyCopy.key('', HASH)).toThrow(/prefix/);
    expect(() => socialRedis.keyCopy.key('stg:slot2', HASH)).toThrow(/prefix/);
  });

  it("names a key's copy by its hash alone, 64 hex characters", () => {
    expect(() => socialRedis.keyCopy.key('stg', `hz_demo_${'a'.repeat(43)}`)).toThrow(TypeError);
    expect(() => socialRedis.keyCopy.key('stg', HASH.slice(1))).toThrow(TypeError);
    expect(() => socialRedis.keyCopy.key('stg', HASH.toUpperCase())).toThrow(TypeError);
    expect(() => socialRedis.keyCopy.key('stg', 'someone@example.com')).toThrow(TypeError);
  });
});
