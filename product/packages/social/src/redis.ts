import { redisKey } from '@hrizzup/core';

/**
 * The Redis key names the keys and agents code uses, each with its lifetime (blueprint section 14,
 * "Redis (Upstash)"). No Redis client is here: the code that uses a key writes it with its `seconds`
 * in the same command or script, so no key lives without an expiry.
 *
 * - **Every name starts with the environment** (`stg`, `pre`, `dev:slot2`...), the first argument of
 *   each builder, from `REDIS_KEY_PREFIX`; `redisKey` refuses any other.
 * - **Only hashes go into a name, never anything personal:** a key is named by its hash alone, so an
 *   email, a display name or a key's secret can't reach a name. A name that changes shape takes a
 *   new version (`v2`).
 * - **Never the only copy:** every one is a cache that can be rebuilt; what matters lives in the
 *   database.
 */
export const socialRedis = {
  /** Who a key is (`key:v2`, with its kind): the key's SHA-256 hash as 64 hex characters. A revocation writes "none" over it. */
  keyCopy: {
    seconds: 60,
    key: (prefix: string, hashHex: string) => {
      if (!/^[0-9a-f]{64}$/.test(hashHex))
        throw new TypeError('A key is named by its hash: 64 hex characters');
      return redisKey(prefix, 'key', 'v2', hashHex);
    },
  },
} as const;
