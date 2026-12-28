import { expect, it, vi } from 'vitest';
import { allow, type Limiter } from './allow.ts';

vi.mock('@vercel/functions', () => ({ waitUntil: () => {}, ipAddress: () => undefined }));

const says = (answer: object): Limiter => ({
  limit: async () =>
    ({ limit: 20, remaining: 0, pending: Promise.resolve(), reset: 0, ...answer }) as never,
});
const fails: Limiter = { limit: () => Promise.reject(new Error('no Redis')) };
const often = { most: 20, seconds: 3600 };

it('counts, and says when they may come again', async () => {
  expect(await allow('x', 'ada', often, says({ success: true }))).toEqual({ allowed: true });
  const full = says({ success: false, reset: Date.now() + 90_000 });
  expect(await allow('x', 'ada', often, full)).toEqual({ allowed: false, retryAfterSeconds: 90 });
});

it('goes on without Redis, unless nothing else would stop it', async () => {
  const slow = says({ success: true, reason: 'timeout' });
  for (const broken of [fails, slow]) {
    expect(await allow('x', 'ada', often, broken)).toEqual({ allowed: true });
    const must = { ...often, mustCount: true } as const;
    expect(await allow('x', 'ada', must, broken)).toMatchObject({ allowed: false });
  }
});
