import { afterEach, beforeEach, expect, it } from 'vitest';
import { resetCache } from '@/lib/brain/cache.ts';
import { NOTHING_LEARNT } from '@/lib/brain/package.ts';
import { redisInMemory } from '@/lib/brain/testing.ts';
import { browserOn, good, studioInFolder } from '../testing.ts';

let studio: ReturnType<typeof studioInFolder>;
beforeEach(() => {
  studio = studioInFolder();
});
afterEach(() => {
  resetCache();
  studio.away();
});

it('hands anybody what the brain has learnt, signed in or not, and the written book while that is nothing', async () => {
  const stranger = browserOn(studio.set, { hz_account: 'none' });
  resetCache(null);
  expect(good(await stranger.call('brain.live', {})).learnt).toEqual(NOTHING_LEARNT);

  const redis = redisInMemory();
  const learnt = { ...NOTHING_LEARNT, version: 3, struck: ['line-opens'] };
  redis.held.set('dev:cache:brain:live:v1', learnt);
  resetCache(redis);
  expect(good(await stranger.call('brain.live', {})).learnt).toEqual(learnt);
});
