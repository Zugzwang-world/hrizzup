import { redisKey } from '@hrizzup/core';
import { Redis } from '@upstash/redis';
import { z } from 'zod';
import { type Learnt, readKnowledge } from './package.ts';

/**
 * The shared copy of what the brain has learnt: one Redis key for everybody, `stg:cache:brain:live:v1`, since nothing in it is about
 * anybody. It lives for as long as the database allows (ten minutes at most), and every change on the console and every new version
 * takes it away. Redis is never the only copy: when it is slow or down, the database is asked.
 */

/** What a browser may have. Words it doesn't know are skipped where they are read, so only the shape is checked here. */
export const learntSchema = z.object({
  version: z.number().int().min(0),
  ways: z.array(
    z.tuple([
      z.string(),
      z.string(),
      z.string(),
      z.union([z.literal(0), z.literal(1)]),
      z.array(z.string()),
    ]),
  ),
  dose: z.record(z.string(), z.number()),
  reach: z.union([z.literal(1), z.literal(2)]),
  struck: z.array(z.string()),
}) as unknown as z.ZodType<Learnt>;

type Kept = Pick<Redis, 'get' | 'set'>;
type Env = Readonly<Record<string, string | undefined>>;
/** How long somebody waits for Redis before the database is asked. */
const REDIS_TIMEOUT_MS = 500;

let made: { redis: Kept; key: string } | null | undefined;

const keyFor = (prefix: string) => redisKey(prefix, 'cache', 'brain', 'live', 'v1');

function cache(env: Env = process.env) {
  if (made !== undefined) return made;
  const url = env.UPSTASH_REDIS_REST_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const prefix = env.REDIS_KEY_PREFIX;
  made =
    url && token && prefix
      ? {
          redis: new Redis({ url, token, enableAutoPipelining: true, retry: false }),
          key: keyFor(prefix),
        }
      : null;
  return made;
}

/** Another Redis, or none, for tests. Without arguments the next call makes the real one again. */
export function resetCache(redis?: Kept | null, prefix = 'dev'): void {
  made = redis === undefined ? undefined : redis && { redis, key: keyFor(prefix) };
}

/** Null after half a second, and when it fails. */
async function soon<T>(work: Promise<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), REDIS_TIMEOUT_MS);
  });
  try {
    return await Promise.race([work, late]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** What stands in the copy's place just after a change. Nobody can read it as a copy, and it ends by itself. */
const CLEARED = { cleared: true };
const CLEARED_S = 10;

/** The copy, or null when there is none, it can't be read or Redis isn't there. Newer code may have written it: see `learntOf`. */
export async function keptLearnt(): Promise<Learnt | null> {
  const at = cache();
  const read = at && learntSchema.safeParse(await soon(at.redis.get(at.key)));
  if (!read?.success) return null;
  const { version, struck } = read.data;
  return { ...readKnowledge(read.data), version, struck };
}

/** Writes the copy where none is: whoever asked the database before a change comes too late with the old one. */
export async function keepLearnt(learnt: Learnt, seconds: number): Promise<void> {
  const at = cache();
  if (!at || seconds < 1) return;
  await soon(at.redis.set(at.key, learnt, { ex: Math.floor(seconds), nx: true }));
}

/** From now on the database is asked again. If Redis can't be reached, the copy ends by itself within ten minutes. */
export async function clearLearnt(): Promise<void> {
  const at = cache();
  if (at) await soon(at.redis.set(at.key, CLEARED, { ex: CLEARED_S }));
}
