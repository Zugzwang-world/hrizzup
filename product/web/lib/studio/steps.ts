import {
  apply,
  type By,
  become,
  bySchema,
  bytesOf,
  chosen,
  cut,
  docsOf,
  type Files,
  filesOf,
  LIMITS,
  namedIn,
  nameOf,
  newId,
  newStops,
  type Op,
  opSchema,
  type Page,
  type Records,
  recordOf,
  refSchema,
  type Step,
  same,
  standing,
  type Thing,
  takeBack,
} from '@hrizzup/page';
import { z } from 'zod';
import { Refusal, type Why } from './refusal.ts';
import {
  type Held,
  type Me,
  STEPS_AT_ONCE,
  type StepLine,
  type StepNew,
  type Store,
} from './store.ts';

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
  // A line cut through an emoji is mended here: the database can't keep half of one.
  says: z
    .string()
    .min(1)
    .max(LIMITS.says)
    .transform((says) => cut(says, LIMITS.says) || 'Changed'),
  ops: z.array(opSchema).max(LIMITS.stepOps),
  by: bySchema.optional(),
  of: refSchema.optional(),
  undoes: z.union([z.number().int().min(1), refSchema]).optional(),
}) satisfies z.ZodType<StepIn, unknown>;

export type Refused = { ref: string; why: Why; says: string };
export type Added = {
  rev: number;
  refused: Refused[];
  /** Every step since the caller's revision, theirs with its number and what takes it back. */
  steps: Step[];
  /** The page and its files, when it isn't what the caller expects: somebody else changed it, or something was refused or left out. */
  page?: Page;
  files?: Files;
};

/**
 * Asked for each step while the page is held: may it change what others have changed since `from`? It gets the step's ops and those
 * others, or null when too much has happened to know, and answers a line that says why not.
 */
export type Guard = {
  from: number;
  stops(ops: readonly Op[], since: readonly Step[] | null): string | null;
};

/**
 * Puts steps on the page as it is now, whatever page they were made on: the last change of one field wins and nothing else is lost. A
 * step that is there already (the same `ref`) is answered and not done twice. One whose targets are all gone, or that would leave a
 * page the check stops, is refused alone, with a line saying why; the others go on. The page is held meanwhile, so many who change it
 * at once come one after another.
 */
export const addSteps = (
  store: Store,
  me: Me,
  id: string,
  base: number,
  sent: readonly unknown[],
  shelf: Records,
  guard?: Guard,
): Promise<Added> =>
  store.pages.hold(me, id, (held) => add(held, base, sent, shelf, { isOurs: false, guard }));

/**
 * Makes the page what it was in an older version, in one step: all of it or nothing, and one tap takes it back. What can't come back,
 * an element that left the shelf or a thing whose picture is gone, stays away and is named.
 */
export const bringBack = (
  store: Store,
  me: Me,
  id: string,
  base: number,
  version: Page,
  shelf: Records,
): Promise<Added> =>
  store.pages.hold(me, id, async (held) => {
    const files = await held.files([...filesOf(version), ...docsOf(version)]);
    const isHere = (thing: Thing) => {
      const alone = { ...version, bands: [], things: [thing], lists: [], facts: {} };
      const named = [...filesOf(alone), ...docsOf(alone)];
      return recordOf(thing, shelf) !== undefined && named.every((one) => one in files);
    };
    const gone = version.things.filter((thing) => !isHere(thing));
    const ops = become(held.row.page, { ...version, things: version.things.filter(isHere) });
    const ref = newId('step');
    const step = { ref, says: 'Brought back an older version', ops, by: { who: 'hand' } };
    const added = await add(held, base, ops.length > 0 ? [step] : [], shelf, { isOurs: true });
    const says = (name: string) => `${name} can't come back: it, or a picture on it, is gone.`;
    const refused = gone.map((one) => ({
      ref,
      why: 'gone' as const,
      says: says(nameOf(one, shelf)),
    }));
    return { ...added, refused: [...added.refused, ...refused] };
  });

/** Takes back one step, everything that belongs to one `of`, or everything an AI did: each by a new step of its own. */
export const undoSteps = (
  store: Store,
  me: Me,
  id: string,
  base: number,
  which: { n: number } | { of: string } | { ai: true },
  shelf: Records,
): Promise<Added> =>
  store.pages.hold(me, id, async (held) => {
    const lines = await held.lines();
    const targets = chosen(
      lines.map((line) => ({ ...line, back: [] })),
      which,
    );
    if (targets.length === 0) throw new Refusal('gone', 'There is nothing left to take back.');
    const of = newId('turn');
    const back = targets.map((step) => ({ ref: newId('step'), of, ...takeBack(step), ops: [] }));
    return add(held, base, back, shelf, { isOurs: false }, lines);
  });

async function add(
  held: Held,
  base: number,
  sent: readonly unknown[],
  shelf: Records,
  { isOurs, guard }: { isOurs: boolean; guard?: Guard | undefined },
  known?: StepLine[],
): Promise<Added> {
  const { row } = held;
  const stops = guard && (await guarded(held, guard));
  const asked = sent.map((one) => ({ ref: refOf(one), read: stepIn.safeParse(one) }));
  const isTakingBack = asked.some(({ read }) => read.data?.undoes !== undefined);
  const work: Work = {
    page: row.page,
    rev: row.rev,
    before: known ?? (isTakingBack ? await held.lines() : []),
    numbers: new Map(),
    back: new Map(),
    files: new Map(Object.values(row.files).map((file) => [file.id, true])),
    isAsSent: base === row.rev,
  };
  for (const line of work.before) work.numbers.set(line.ref, line.n);
  const named = asked.flatMap(({ read }) => (read.data ? namedIn(read.data.ops) : []));
  await askFor(held, work, named);
  if (isTakingBack) {
    const wanted = asked.map(({ read }) => numberOf(work, read.data?.undoes));
    for (const step of await held.steps(wanted.filter((n) => n !== undefined))) {
      work.back.set(step.n, step.back);
    }
  }

  const refused: Refused[] = [];
  let isLookedUp = isTakingBack;
  for (let from = 0; from < asked.length; from += STEPS_AT_ONCE) {
    const some = asked.slice(from, from + STEPS_AT_ONCE);
    for (;;) {
      const next: Work = {
        ...work,
        before: [...work.before],
        numbers: new Map(work.numbers),
        back: new Map(work.back),
      };
      const made: StepNew[] = [];
      const no: Refused[] = [];
      for (const { ref, read } of some) {
        if (next.numbers.has(ref)) {
          next.isAsSent = false;
          continue;
        }
        const step = await tryStep(held, next, read, shelf, isOurs, stops);
        if ('why' in step) no.push({ ref, ...step });
        else made.push(step);
      }
      if (no.length > 0 && !isLookedUp) {
        // What can't be done may have been done before, by a try whose answer never arrived: then nothing is wrong with it.
        for (const line of await held.lines()) work.numbers.set(line.ref, line.n);
        isLookedUp = true;
        continue;
      }
      const there = made.length > 0 ? await held.write(next.page, made) : null;
      if (there) {
        if (there.size === 0) throw new Error('A held page moved');
        // Some were written before, by a try whose answer never arrived: once more without them.
        for (const [ref, n] of there) work.numbers.set(ref, n);
        work.isAsSent = false;
        continue;
      }
      refused.push(...no);
      Object.assign(work, next);
      break;
    }
  }

  const since = await held.since(base);
  const isExpected = !isOurs && work.isAsSent && refused.length === 0 && !since.page;
  return {
    rev: work.rev,
    refused,
    steps: since.steps,
    ...(isExpected ? {} : { page: work.page, files: { ...row.files, ...since.files } }),
  };
}

type Stops = (ops: readonly Op[]) => string | null;
/** What others did since is read once, on the held page: nobody can come between this look and the writing. */
async function guarded(held: Held, { from, stops }: Guard): Promise<Stops> {
  if (from >= held.row.rev) return (ops) => stops(ops, []);
  const { steps, page } = await held.since(from);
  return (ops) => stops(ops, page ? null : steps);
}

/** Asks, all at once, which of these files may stand on this page. */
async function askFor(held: Held, work: Work, ids: readonly string[]) {
  const unasked = [...new Set(ids)].filter((id) => !work.files.has(id));
  if (unasked.length === 0) return;
  const found = await held.files(unasked);
  for (const id of unasked) work.files.set(id, id in found);
}

const refOf = (sent: unknown): string => String((sent as { ref?: unknown } | null)?.ref ?? '');

/** What is known while steps are put on. */
type Work = {
  page: Page;
  rev: number;
  /** The history, when something is taken back; else only the steps made here. */
  before: StepLine[];
  /** The number of each step that is there, by its `ref`. */
  numbers: Map<string, number>;
  /** What takes a step back, by its number. */
  back: Map<number, Op[]>;
  /** Whether a file may stand on this page, once somebody asked. */
  files: Map<string, boolean>;
  isAsSent: boolean;
};

const numberOf = (work: Work, undoes: number | string | undefined): number | undefined =>
  typeof undoes === 'string' ? work.numbers.get(undoes) : undoes;

const isStanding = (work: Work, number: number): boolean =>
  standing(work.before.map((line) => ({ ...line, back: [] }))).some(
    ({ step }) => step.n === number,
  );

/** Works one step out on the page as it is by now, or says why it can't be done. */
async function tryStep(
  held: Held,
  work: Work,
  read: z.ZodSafeParseResult<StepIn>,
  shelf: Records,
  isOurs: boolean,
  stops?: Stops,
): Promise<StepNew | Omit<Refused, 'ref'>> {
  if (!read.success) return { why: 'shape', says: "This change can't be read." };
  const { undoes, by = { who: 'hand' }, ...step } = read.data;
  if (!isOurs && bytesOf(step.ops) > LIMITS.stepBytes) {
    return { why: 'full', says: 'That is too much for one change.' };
  }
  const number = numberOf(work, undoes);
  const back = number !== undefined && isStanding(work, number) ? work.back.get(number) : undefined;
  if (undoes !== undefined && !back) return { why: 'gone', says: 'That was taken back already.' };
  // What takes a step back is what the server wrote down then, whatever the browser sent.
  const ops = back ?? step.ops;
  const stopped = stops?.(ops);
  if (stopped) return { why: 'gone', says: stopped };
  const done = apply(work.page, ops);
  if (ops.length > 0 && done.back.length === 0 && done.left.length > 0) {
    return { why: 'gone', says: 'What this changes is gone already.' };
  }
  await askFor(held, work, [...filesOf(done.page), ...namedIn(ops)]);
  if (namedIn(ops).some((id) => !work.files.get(id))) {
    return { why: 'gone', says: 'A picture or sound in this change is gone.' };
  }
  const files = { has: (id: string) => work.files.get(id) === true };
  const [stop] = newStops(work.page, done.page, shelf, { by, files });
  if (stop) return { why: stop.code as Why, says: stop.says };

  if (done.left.length > 0 || !same(ops, step.ops)) work.isAsSent = false;
  const n = work.rev + 1;
  const made: StepNew = {
    ...step,
    ops,
    by,
    back: done.back,
    ...(number === undefined ? {} : { undoes: number }),
  };
  work.page = done.page;
  work.rev = n;
  work.numbers.set(step.ref, n);
  work.back.set(n, done.back);
  work.before.push({ ...lineOf(made), n, at: '' });
  return made;
}

const lineOf = ({ ops: _, back: __, ...line }: StepNew) => line;
