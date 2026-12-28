import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetCache } from './cache.ts';
import { live, onStaging, redisInMemory, report } from './testing.ts';

/** One run from the site's side: begin, learn, end, then nobody works with the old version any more. */

const held = vi.hoisted(() => ({ pool: null as object | null }));
const learn = vi.fn();
vi.mock('@/lib/db.ts', () => ({ database: () => held.pool }));
vi.mock('./package.ts', async (original) => ({
  ...(await original<typeof import('./package.ts')>()),
  // In two stretches, as the real one has several.
  *learning(...given: unknown[]) {
    yield;
    return learn(...given);
  },
}));
const { learnOnce } = await import('./run.ts');

const ADMIN = '11111111-2222-4333-8444-555555555555';
const RUN = '00000000-0000-4000-8000-0000000000ab';
const RECORDS = [{ voice: 1 }, { voice: 2 }];
const { knowledge } = live();

let answers: Record<'begin' | 'end', unknown>;
let asked: { text: string; values: unknown[]; as: unknown }[];
let redis: ReturnType<typeof redisInMemory>;
let said: string[];
beforeEach(() => {
  onStaging(vi.stubEnv);
  answers = { begin: { run: RUN, records: RECORDS, struck: ['words-first'] }, end: { version: 7 } };
  asked = [];
  said = [];
  let as: unknown;
  const query = async (text: string, values: unknown[] = []) => {
    if (text.includes('set_config')) as = values[2];
    const call = /brain\.learn_(begin|end)/.exec(text)?.[1] as 'begin' | 'end' | undefined;
    if (!call) return { rows: [] };
    asked.push({ text, values, as });
    const answer = answers[call];
    if (answer instanceof Error) throw answer;
    return { rows: [{ answer }] };
  };
  held.pool = { connect: async () => ({ query, release: () => {} }) };
  redis = redisInMemory();
  redis.held.set('stg:cache:brain:live:v1', live());
  resetCache(redis, 'stg');
  learn.mockReset().mockReturnValue({ knowledge, report: report(), passed: true });
  for (const name of ['log', 'error'] as const) {
    vi.spyOn(console, name).mockImplementation((line) => void said.push(String(line)));
  }
});
afterEach(() => {
  resetCache();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('learnOnce', () => {
  it('learns from what the database hands out, keeps the result there and clears the copy', async () => {
    expect(await learnOnce()).toEqual({ version: 7, passed: true });
    expect(learn).toHaveBeenCalledExactlyOnceWith(RECORDS, ['words-first']);
    expect(asked).toEqual([
      { text: 'select brain.learn_begin($1) as answer', values: [false], as: '' },
      {
        text: 'select brain.learn_end($1::uuid, $2::jsonb, $3::jsonb, $4) as answer',
        values: [RUN, JSON.stringify(knowledge), JSON.stringify(report()), true],
        as: '',
      },
    ]);
    expect(redis.held.get('stg:cache:brain:live:v1')).toEqual({ cleared: true });
  });

  it('lets others work between two stretches of it', async () => {
    const order: string[] = [];
    learn.mockImplementation(() => {
      order.push('learnt');
      return { knowledge, report: report(), passed: true };
    });
    answers.begin = new Proxy(answers.begin as object, {
      get: (begun, name) => {
        if (name === 'records') setImmediate(() => order.push('somebody else'));
        return Reflect.get(begun, name);
      },
    });
    await learnOnce();
    expect(order).toEqual(['somebody else', 'learnt']);
  });

  it('runs at once for an admin, in the admin’s name', async () => {
    await learnOnce(ADMIN);
    expect(asked[0]).toMatchObject({ values: [true], as: ADMIN });
  });

  it('says in one line the version, whether it passed and how long it took, and nothing else', async () => {
    await learnOnce();
    learn.mockReturnValue({ knowledge, report: report({ why: ['Too alike'] }), passed: false });
    expect(await learnOnce()).toEqual({ version: 7, passed: false });
    expect(said).toHaveLength(2);
    expect(said[0]).toMatch(/^brain: version 7 passed, \d+ ms$/);
    expect(said[1]).toMatch(/^brain: version 7 did not pass, \d+ ms$/);
  });

  it.each(['off', 'running', 'not yet'])(
    'stops, and says nothing, when the database answers "%s"',
    async (why) => {
      answers.begin = { run: null, why };
      expect(await learnOnce()).toEqual({ version: null, why });
      expect(learn).not.toHaveBeenCalled();
      expect(said).toEqual([]);
      expect(redis.held.size).toBe(1);
    },
  );

  it('keeps nothing when somebody left while it was learning', async () => {
    answers.end = { version: null, why: 'late' };
    expect(await learnOnce()).toEqual({ version: null, why: 'late' });
    expect(said).toEqual([]);
  });

  it('never throws, and names only the kind of error', async () => {
    learn.mockImplementation(() => {
      throw new TypeError('about somebody’s page');
    });
    expect(await learnOnce()).toEqual({ version: null, why: 'broken' });
    expect(asked).toHaveLength(1);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^brain: a run failed: TypeError, \d+ ms$/);
    held.pool = null;
    expect(await learnOnce()).toEqual({ version: null, why: 'broken' });
  });

  it('never runs on a preview, whoever asks', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'preview');
    expect(await learnOnce()).toEqual({ version: null, why: 'preview' });
    expect(await learnOnce(ADMIN)).toEqual({ version: null, why: 'preview' });
    expect(asked).toEqual([]);
  });
});
