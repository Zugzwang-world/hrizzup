import {
  apply,
  type By,
  bySchema,
  bytesOf,
  chosen,
  type Files,
  filesOf,
  LIMITS,
  newId,
  newStops,
  type Op,
  opSchema,
  type Page,
  type Records,
  refSchema,
  type Step,
  same,
  standing,
  takeBack,
} from '@hrizzup/page';
import { z } from 'zod';
import { Refusal, type Why } from './refusal.ts';
import type { Me, Store } from './store.ts';

/**
 * A step as a browser sends it. `undoes` is the number of the step it takes back, or its `ref` while that has no number yet; the ops
 * of such a step are the ones the server kept, so they can be left empty.
 */
export type StepIn = {
  ref: string;
  says: string;
  ops: Op[];
  by?: By;
  of?: string;
  undoes?: number | string;
};

export const stepIn = z.strictObject({
  ref: refSchema,
  says: z.string().min(1).max(LIMITS.says),
  ops: z.array(opSchema).max(LIMITS.stepOps),
  by: bySchema.optional(),
  of: refSchema.optional(),
  undoes: z.union([z.number().int().min(1), refSchema]).optional(),
}) satisfies z.ZodType<StepIn>;

export type Refused = { ref: string; why: Why; says: string };
export type Added = {
  rev: number;
  refused: Refused[];
  /** Every step since the caller's revision, theirs with its number and what takes it back. */
  steps: Step[];
  /** The page, when it isn't what the caller expects: somebody else changed it, or something was refused or left out. */
  page?: Page;
};

const TRIES = 6;

/**
 * Puts steps on the newest page, whatever page they were made on: the last change of one field wins and nothing else is lost. A step
 * that is there already (the same `ref`) is answered and not done twice. One whose targets are all gone, or that would leave a page
 * the check stops, is refused alone, with a line saying why; the others go on.
 */
export async function addSteps(
  store: Store,
  me: Me,
  id: string,
  base: number,
  sent: readonly unknown[],
  shelf: Records,
  /** Steps the server made itself may carry a whole page. */
  { isOurs = false }: { isOurs?: boolean } = {},
): Promise<Added> {
  for (let tries = 0; tries < TRIES; tries++) {
    const row = await store.pages.get(me, id);
    const { steps: had } = await store.steps.list(me, id);
    const own = await store.files.of(me, id);
    const numbers = new Map(had.map((step) => [step.ref, step.n]));
    const made: Step[] = [];
    const refused: Refused[] = [];
    let page = row.page;
    let isAsSent = base === row.rev;
    for (const one of sent) {
      const ref = String((one as { ref?: unknown } | null)?.ref ?? '');
      if (numbers.has(ref)) {
        isAsSent = false;
        continue;
      }
      const done = await tryStep(store, page, one, [...had, ...made], numbers, shelf, isOurs, own);
      if ('why' in done) {
        refused.push({ ref, ...done });
        continue;
      }
      const n = row.rev + made.length + 1;
      made.push({ ...done.step, n });
      numbers.set(done.step.ref, n);
      page = done.page;
      if (done.isLess) isAsSent = false;
    }
    if (made.length > 0 && !(await store.steps.write(me, id, row.rev, page, made))) continue;
    const since = await store.steps.since(me, id, base);
    const isExpected = !isOurs && isAsSent && refused.length === 0 && since !== null;
    const rev = row.rev + made.length;
    return {
      rev,
      refused,
      steps: (since ?? made).filter((step) => step.n <= rev),
      ...(isExpected ? {} : { page }),
    };
  }
  throw new Refusal('busy', 'Many changes at once. Yours is kept, and tried again.');
}

type Tried = { step: Omit<Step, 'n'>; page: Page; isLess: boolean } | Omit<Refused, 'ref'>;

async function tryStep(
  store: Store,
  page: Page,
  sent: unknown,
  before: readonly Step[],
  numbers: ReadonlyMap<string, number>,
  shelf: Records,
  isOurs: boolean,
  /** The page's own files, those that are still coming among them. */
  own: Files,
): Promise<Tried> {
  const read = stepIn.safeParse(sent);
  if (!read.success) return { why: 'shape', says: "This change can't be read." };
  const { undoes, by = { who: 'hand' }, ...step } = read.data;
  if (!isOurs && bytesOf(step.ops) > LIMITS.stepBytes) {
    return { why: 'full', says: 'That is too much for one change.' };
  }
  const number = typeof undoes === 'string' ? numbers.get(undoes) : undoes;
  const target = standing(before).find((one) => one.step.n === number)?.step;
  if (undoes !== undefined && !target) {
    return { why: 'gone', says: 'That was taken back already.' };
  }
  // What takes a step back is what the server wrote down then, whatever the browser sent.
  const ops = target ? target.back : step.ops;
  const done = apply(page, ops);
  if (ops.length > 0 && done.back.length === 0 && done.left.length > 0) {
    return { why: 'gone', says: 'What this changes is gone already.' };
  }
  const files = { ...(await store.files.facts(filesOf(done.page))), ...own };
  const [stop] = newStops(page, done.page, shelf, { by, files: { has: (id) => id in files } });
  if (stop) return { why: stop.code as Why, says: stop.says };
  return {
    page: done.page,
    isLess: done.left.length > 0 || !same(ops, step.ops),
    step: {
      ...step,
      ops,
      by,
      back: done.back,
      ...(target ? { undoes: target.n } : {}),
      at: new Date().toISOString(),
    },
  };
}

/** Takes back one step, everything that belongs to one `of`, or everything an AI did: each by a new step of its own. */
export async function undoSteps(
  store: Store,
  me: Me,
  id: string,
  base: number,
  which: { n: number } | { of: string } | { ai: true },
  shelf: Records,
): Promise<Added> {
  const { steps } = await store.steps.list(me, id);
  const targets = chosen(steps, which);
  if (targets.length === 0) throw new Refusal('gone', 'There is nothing left to take back.');
  const of = newId('turn');
  const back = targets.map((step) => ({ ref: newId('step'), of, ...takeBack(step), ops: [] }));
  return addSteps(store, me, id, base, back, shelf);
}
