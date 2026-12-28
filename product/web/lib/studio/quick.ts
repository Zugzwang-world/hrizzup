import { redisKey } from '@hrizzup/core';
import { Redis } from '@upstash/redis';
import { currentEnvironment } from '@/lib/env.ts';
import { Refusal } from './refusal.ts';

/**
 * What lives for seconds or hours and may be lost at any time: who has a page open, its newest revision, and whose AI is on it. In
 * Redis, each under a key that ends by itself (`stg:studio:here:<page>`, `stg:studio:rev:<page>`, `stg:ai:page:<page>`,
 * `stg:ai:code:<hash>`). Nothing here is the only copy of anything a person made.
 */
export type Name = readonly [purpose: 'studio' | 'ai', sort: 'rev' | 'page' | 'code', of: string];
export const revOf = (page: string): Name => ['studio', 'rev', page];
export const aiOf = (page: string): Name => ['ai', 'page', page];
export const codeAt = (hash: string): Name => ['ai', 'code', hash];

export type Seen = {
  /** Screens that have this page open, the asking one included. */
  screens: number;
  /** What is kept under `aiOf`. */
  ai: string | null;
  /** What is kept under `revOf`. */
  rev: number | null;
};

export type Quick = {
  /** This screen is there. Without an answer in time each screen is alone. */
  seen(page: string, screen: string): Promise<Seen>;
  read(name: Name): Promise<string | null>;
  put(name: Name, value: string, ms: number): Promise<void>;
  /** Writes `now` (null takes it away) only where `was` still stands (null: nothing). */
  swap(name: Name, was: string | null, now: string | null, ms: number): Promise<boolean>;
  /** Writes a number, unless a higher one is there. Whether it worked is never told: it only spares questions. */
  raise(name: Name, to: number, ms: number): Promise<void>;
};

/** A screen that hasn't asked for this long has gone. */
const HERE_MS = 15_000;
/** How long an answer waits for Redis. */
const WAIT_MS = 1_000;
const ALONE: Seen = { screens: 1, ai: null, rev: null };

const SWAP = `if (redis.call('GET',KEYS[1]) or '') ~= ARGV[1] then return 0 end
if ARGV[2] == '' then redis.call('DEL',KEYS[1]) else redis.call('SET',KEYS[1],ARGV[2],'PX',ARGV[3]) end
return 1`;
const RAISE = `if tonumber(redis.call('GET',KEYS[1]) or '-1') < tonumber(ARGV[1])
then redis.call('SET',KEYS[1],ARGV[1],'PX',ARGV[2]) end
return 1`;

type Env = Readonly<Record<string, string | undefined>>;

const late = () => new Refusal('busy', 'That took too long. Try again in a moment.');
function inTime<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const over = new Promise<never>((_, no) => {
    timer = setTimeout(() => no(late()), WAIT_MS);
  });
  return Promise.race([work, over])
    .catch(() => {
      throw late();
    })
    .finally(() => clearTimeout(timer));
}

export function redisQuick(redis: Redis, prefix: string): Quick {
  const at = ([purpose, ...parts]: Name) => redisKey(prefix, purpose, ...parts);
  return {
    async seen(page, screen) {
      const key = redisKey(prefix, 'studio', 'here', page);
      const now = Date.now();
      const asked = redis
        .multi()
        .zadd(key, { score: now, member: screen })
        .zremrangebyscore(key, 0, now - HERE_MS)
        .zcard(key)
        .pexpire(key, 2 * HERE_MS)
        .get<string>(at(aiOf(page)))
        .get<string>(at(revOf(page)))
        .exec<[unknown, unknown, number, unknown, string | null, string | null]>();
      try {
        const [, , screens, , ai, rev] = await inTime(asked);
        return {
          screens: Math.max(1, Number(screens)),
          ai,
          rev: rev === null ? null : Number(rev),
        };
      } catch {
        return ALONE;
      }
    },
    read: (name) => inTime(redis.get<string>(at(name))),
    async put(name, value, ms) {
      await inTime(redis.set(at(name), value, { px: ms }));
    },
    async swap(name, was, now, ms) {
      return Number(await inTime(redis.eval(SWAP, [at(name)], [was ?? '', now ?? '', ms]))) === 1;
    },
    async raise(name, to, ms) {
      await inTime(redis.eval(RAISE, [at(name)], [to, ms])).catch(() => undefined);
    },
  };
}

/** The same in this process alone, for tests and for a machine without Redis. */
export function quickHere(clock: () => number = Date.now): Quick {
  const kept = new Map<string, { value: string; ends: number }>();
  const screens = new Map<string, Map<string, number>>();
  const get = (name: Name) => {
    const one = kept.get(name.join(':'));
    return one && one.ends > clock() ? one.value : null;
  };
  const set = (name: Name, value: string | null, ms: number) => {
    if (value === null) kept.delete(name.join(':'));
    else kept.set(name.join(':'), { value, ends: clock() + ms });
  };
  return {
    async seen(page, screen) {
      const here = screens.get(page) ?? new Map<string, number>();
      screens.set(page, here);
      here.set(screen, clock());
      for (const [one, last] of here) if (clock() - last > HERE_MS) here.delete(one);
      const rev = get(revOf(page));
      return { screens: here.size, ai: get(aiOf(page)), rev: rev === null ? null : Number(rev) };
    },
    read: async (name) => get(name),
    put: async (name, value, ms) => set(name, value, ms),
    async swap(name, was, now, ms) {
      if (get(name) !== was) return false;
      set(name, now, ms);
      return true;
    },
    async raise(name, to, ms) {
      if (Number(get(name) ?? -1) < to) set(name, String(to), ms);
    },
  };
}

/** Null where a deployed site has no Redis: then nobody's AI can come in, and everything else goes on. */
export function quickOf(env: Env = process.env): Quick | null {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = env;
  const prefix = env.REDIS_KEY_PREFIX;
  if (url && token && prefix) {
    // Values come back as they were written, never read as JSON on the way.
    return redisQuick(
      new Redis({
        url,
        token,
        enableAutoPipelining: true,
        automaticDeserialization: false,
        retry: false,
      }),
      prefix,
    );
  }
  return currentEnvironment(env) === 'development' ? quickHere() : null;
}
