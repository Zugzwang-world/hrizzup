import { type Transaction, transaction } from '@hrizzup/db';
import { database } from '@/lib/db.ts';
import { brainLearns } from '@/lib/env.ts';
import { clearLearnt } from './cache.ts';
import { type Learned, learning, type Read } from './package.ts';

/** How a run ended. Without a version, `why` is the database's own word, or one of the last two. */
export type Run =
  | { version: number; passed: boolean }
  | { version: null; why: 'off' | 'running' | 'not yet' | 'late' | 'preview' | 'broken' };

type Begun =
  | { run: string; records: Read[]; struck: string[] }
  | { run: null; why: 'off' | 'running' | 'not yet' };
type Ended = { version: number } | { version: null; why: 'late' };

/** Others are asking this server too: whoever waits is seen to between two stretches of the work. */
async function inStretches(work: Generator<void, Learned>): Promise<Learned> {
  for (;;) {
    const step = work.next();
    if (step.done) return step.value;
    await new Promise((next) => setImmediate(next));
  }
}

/**
 * One run: the database hands out what has stood for a day, the package learns from all of it, and the database keeps the result as a
 * new version (docs/brain/design.md, sections 4 and 5). The daily one comes from whoever found it due; `admin` is the account that
 * pressed "Learn now", and then it runs whatever the day.
 *
 * It never throws. A run that breaks in the middle is tried again after a day, and the console says that it never ended.
 */
export async function learnOnce(admin: string | null = null): Promise<Run> {
  if (!brainLearns()) return { version: null, why: 'preview' };
  const start = performance.now();
  // The version, whether it passed and how long it took, or the kind of error. Never a count or a word of what was learnt.
  const took = () => `${Math.round(performance.now() - start)} ms`;
  try {
    const pool = database();
    if (!pool) return { version: null, why: 'broken' };
    const ask = async <T>(call: string, values: unknown[]) =>
      transaction(
        pool,
        async (tx: Transaction) => {
          const { rows } = await tx.query<{ answer: T }>(`select brain.${call} as answer`, values);
          return (rows[0] as { answer: T }).answer;
        },
        { account: admin },
      );
    const begun = await ask<Begun>('learn_begin($1)', [admin !== null]);
    if (begun.run === null) return { version: null, why: begun.why };
    const { knowledge, report, passed } = await inStretches(learning(begun.records, begun.struck));
    const ended = await ask<Ended>('learn_end($1::uuid, $2::jsonb, $3::jsonb, $4)', [
      begun.run,
      JSON.stringify(knowledge),
      JSON.stringify(report),
      passed,
    ]);
    if (ended.version === null) return { version: null, why: ended.why };
    await clearLearnt();
    console.log(`brain: version ${ended.version} ${passed ? 'passed' : 'did not pass'}, ${took()}`);
    return { version: ended.version, passed };
  } catch (error) {
    console.error(
      `brain: a run failed: ${error instanceof Error ? error.name : 'unknown'}, ${took()}`,
    );
    return { version: null, why: 'broken' };
  }
}
