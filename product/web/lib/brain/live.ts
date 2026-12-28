import { type Transaction, transaction } from '@hrizzup/db';
import { waitUntil } from '@vercel/functions';
import { after } from 'next/server';
import { database } from '@/lib/db.ts';
import { brainLearns } from '@/lib/env.ts';
import { keepLearnt, keptLearnt, learntSchema } from './cache.ts';
import { type Knowledge, type Learnt, NOTHING_LEARNT, readKnowledge } from './package.ts';
import { learnOnce } from './run.ts';

/** What the database answers. `version` and `knowledge` are null while nothing is live, and when an admin switched it off. */
export type Live = {
  version: number | null;
  knowledge: Knowledge | null;
  struck: string[];
  due: boolean;
  keep: number;
};

async function askLive(tx: Transaction): Promise<Live> {
  const { rows } = await tx.query<{ live: Live }>('select brain.live() as live');
  return (rows[0] as { live: Live }).live;
}

/**
 * What a browser may have of it. Without a version that is our written book, and what an admin struck stays struck in that too. A
 * shape nobody knows is the written book as well; a word this code doesn't know, from a version made by newer code, is skipped
 * (`readKnowledge`, CHARTER.md 7.4), and the rest is used.
 */
export function learntOf({ version, knowledge, struck }: Live): Learnt {
  const book = { ...NOTHING_LEARNT, struck };
  if (version === null) return book;
  const read = learntSchema.safeParse({ ...knowledge, version, struck });
  return read.success ? { ...readKnowledge(read.data), version, struck } : book;
}

/**
 * What the brain has learnt, for `suggest`: the shared copy, else the database, else the written book alone. It never throws, because
 * nobody should be without ideas when something of ours is down.
 *
 * Whoever finds no copy and a run due starts it, once their own answer has gone (docs/brain/design.md, section 5). That is at most one
 * asker in ten minutes, and the database lets one of them begin a day.
 */
export async function learnt(): Promise<Learnt> {
  const kept = await keptLearnt();
  if (kept) return kept;
  try {
    const pool = database();
    if (!pool) return NOTHING_LEARNT;
    const live = await transaction(pool, askLive, { account: null, attempts: 1 });
    const now = learntOf(live);
    waitUntil(keepLearnt(now, live.keep));
    if (live.due && brainLearns()) after(() => learnOnce());
    return now;
  } catch {
    return NOTHING_LEARNT;
  }
}
