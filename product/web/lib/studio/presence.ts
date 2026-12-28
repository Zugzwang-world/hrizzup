import { redisKey } from '@hrizzup/core';
import { Redis } from '@upstash/redis';
import type { Here, Presence } from './store.ts';

/** A screen that hasn't asked for this long has gone. */
const HERE_MS = 15_000;
/** How long an answer waits for Redis. */
const WAIT_MS = 1_000;

type Env = Readonly<Record<string, string | undefined>>;

/**
 * Who has a page open right now, in Redis: `stg:studio:here:<page>` holds each screen and when it last asked, and goes by itself 30
 * seconds after the last one. Only the count is ever answered. Without Redis, or when it is slow, each screen is alone: nothing but
 * the pace at which screens ask for news hangs on it.
 */
export function redisPresence(env: Env = process.env): Presence {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;
  const prefix = env.REDIS_KEY_PREFIX;
  if (!url || !token || !prefix) return { seen: async () => ALONE };
  const redis = new Redis({ url, token, enableAutoPipelining: true, retry: false });
  return {
    async seen(_, page, screen) {
      const key = redisKey(prefix, 'studio', 'here', page);
      const at = Date.now();
      const counted = redis
        .multi()
        .zadd(key, { score: at, member: screen })
        .zremrangebyscore(key, 0, at - HERE_MS)
        .zcard(key)
        .pexpire(key, 2 * HERE_MS)
        .exec<[unknown, unknown, number, unknown]>()
        .then(([, , screens]): Here => ({ screens: Math.max(1, screens) }))
        .catch(() => ALONE);
      let timer: ReturnType<typeof setTimeout> | undefined;
      const late = new Promise<Here>((resolve) => {
        timer = setTimeout(() => resolve(ALONE), WAIT_MS);
      });
      return Promise.race([counted, late]).finally(() => clearTimeout(timer));
    },
  };
}
const ALONE: Here = { screens: 1 };
