import { Redis } from '@upstash/redis';
import { afterEach, expect, it, vi } from 'vitest';
import { aiOf, codeAt, quickHere, quickOf, redisQuick, revOf } from './quick.ts';

type Command = (string | number)[];
/** What Upstash would be sent, answered by `reply`. */
function redisWith(reply: (command: Command) => unknown) {
  const sent: Command[] = [];
  vi.stubGlobal('fetch', async (_: unknown, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as Command | Command[];
    const many = Array.isArray(body[0]);
    const commands = (many ? body : [body]) as Command[];
    sent.push(...commands);
    const answers = [];
    for (const one of commands) answers.push({ result: await reply(one) });
    return Response.json(many ? answers : answers[0]);
  });
  const redis = new Redis({
    url: 'https://redis.test',
    token: 'x',
    enableAutoPipelining: true,
    automaticDeserialization: false,
    retry: false,
  });
  return { sent, quick: redisQuick(redis, 'stg') };
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('names every key by the environment and what it is for, and lets each end by itself', async () => {
  const { sent, quick } = redisWith(([name]) => (name === 'eval' || name === 'EVAL' ? 1 : null));
  await quick.seen('p_abcdefgh', 's_screen00');
  await quick.put(codeAt('f00d'), 'p_abcdefgh', 5000);
  await quick.swap(aiOf('p_abcdefgh'), null, 'x', 7000);
  await quick.raise(revOf('p_abcdefgh'), 4, 9000);
  const lines = sent.map((one) => one.map(String));
  const keys = lines.flatMap((one) => one.filter((word) => word.startsWith('stg:')));
  expect(new Set(keys)).toEqual(
    new Set([
      'stg:studio:here:p_abcdefgh',
      'stg:ai:page:p_abcdefgh',
      'stg:studio:rev:p_abcdefgh',
      'stg:ai:code:f00d',
    ]),
  );
  const line = (word: string) => lines.find((one) => one.some((part) => part.includes(word)));
  expect(line('pexpire') ?? line('PEXPIRE')).toContain('30000');
  expect(lines.find((one) => one.includes('stg:ai:code:f00d'))).toContain('5000');
  expect(line("ARGV[2] == ''")).toEqual(expect.arrayContaining(['', 'x', '7000']));
  expect(line('tonumber')).toEqual(expect.arrayContaining(['4', '9000']));
});

it('leaves each screen alone, and says so to an AI, when Redis is away or too slow', async () => {
  for (const reply of [
    () => Promise.reject(new Error('away')),
    () => new Promise(() => undefined),
  ]) {
    vi.useFakeTimers();
    const { quick } = redisWith(reply);
    const all = Promise.all([
      quick.seen('p_abcdefgh', 's_screen00'),
      quick.raise(revOf('p_abcdefgh'), 4, 9000),
      quick.read(aiOf('p_abcdefgh')).catch((error) => error.why),
      quick.swap(aiOf('p_abcdefgh'), null, 'x', 7000).catch((error) => error.why),
    ]);
    await vi.advanceTimersByTimeAsync(1100);
    expect(await all).toEqual([{ screens: 1, ai: null, rev: null }, undefined, 'busy', 'busy']);
    vi.useRealTimers();
  }
});

it('never lets an older revision win, nor a change of what has moved on', async () => {
  let now = 1000;
  const quick = quickHere(() => now);
  const rev = async () => (await quick.seen('p', 's')).rev;
  await quick.raise(revOf('p'), 5, 100);
  await quick.raise(revOf('p'), 4, 100);
  expect(await rev()).toBe(5);
  expect(await quick.swap(aiOf('p'), null, 'one', 100)).toBe(true);
  expect(await quick.swap(aiOf('p'), null, 'two', 100)).toBe(false);
  expect(await quick.swap(aiOf('p'), 'one', 'two', 100)).toBe(true);
  now += 101;
  expect(await rev()).toBeNull();
  expect(await quick.read(aiOf('p'))).toBeNull();
});

it('is not there where a deployed site has no Redis', () => {
  expect(quickOf({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging' })).toBeNull();
  expect(quickOf({})).not.toBeNull();
});
