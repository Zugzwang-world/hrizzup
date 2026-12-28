import { DatabaseBusyError, errorCode, type Transaction, transaction } from '@hrizzup/db';
import type { Answers, FileFacts, Files, Page, Step } from '@hrizzup/page';
import type { Pool } from 'pg';
import { isGone, isNotHere, isNotYours, Refusal } from './refusal.ts';
import {
  type FileRow,
  type FileRows,
  type Held,
  type LiveAt,
  type Me,
  type PageRow,
  type PageSort,
  type Presence,
  type Since,
  STEPS_OPENED,
  type StepLine,
  type Store,
} from './store.ts';

/**
 * The builder's store on the database (docs/design/studio-database.md; `infra/supabase/migrations/*_studio_*.sql`). Every function is
 * one transaction as the app's own role, and the database decides whose a page is: the signed-in person's, or that of the browser
 * whose secret's hash came along. What it refuses becomes a `Refusal`, with the line the person reads.
 */
export function databaseStore(pool: Pick<Pool, 'connect'>, presence: Presence): Store {
  /** One transaction as whoever asks. */
  async function as<T>(me: Me, work: (ask: Ask, owner: Buffer | null) => Promise<T>): Promise<T> {
    try {
      return await transaction(pool, (tx) => work(asker(tx), ownerOf(me)), { account: me.account });
    } catch (error) {
      throw refusalOf(error) ?? error;
    }
  }

  return {
    pages: {
      start: (me, { id, page, started, sort, files = [] }) =>
        as(me, async (ask, owner) => {
          const values = [id, owner, sort, json(page), started && json(started), files];
          await ask('studio.page_start($1, $2, $3, $4, $5, null, $6)', values);
        }),
      // Asking for nothing of its history reads the page's owner and no more.
      owns: (me, id) =>
        as(me, async (ask, owner) => {
          await ask('studio.steps_list($1, $2, 1, 1)', [id, owner]);
        }),
      get: (me, id) =>
        as(me, async (ask, owner) => rowOf(await ask('studio.page_get($1, $2)', [id, owner]))),
      open: (me, id, count) =>
        as(me, async (ask, owner) => {
          const row = rowOf(await ask('studio.page_get($1, $2)', [id, owner]));
          return { row, steps: await newest(ask, owner, id, row.rev, count) };
        }),
      list: (me) =>
        as(me, async (ask, owner) => {
          const { pages } = await ask<{ pages: LineAnswer[] }>('studio.page_list($1)', [owner]);
          return pages.map(({ id, sort, kind, name, rev, kept, touched_at, live }) => ({
            id,
            sort,
            kind,
            name,
            rev,
            isKept: kept,
            touched: touched_at,
            live: liveOf(live),
          }));
        }),
      keep: (me) =>
        as(me, async (ask, owner) => {
          if (owner === null) return [];
          return (await ask<{ kept: string[] }>('studio.page_keep($1)', [owner])).kept;
        }),
      hold: (me, id, work) =>
        as(me, async (ask, owner) => {
          const row = rowOf(await ask('studio.page_get($1, $2, true)', [id, owner]));
          return work(heldOf(ask, owner, row));
        }),
    },

    steps: {
      since: (me, id, rev) => as(me, (ask, owner) => since(ask, owner, id, rev)),
      list: (me, id, before, count) =>
        as(me, async (ask, owner) => {
          const { steps, oldest } = await ask<Listed>('studio.steps_list($1, $2, $3, $4, true)', [
            id,
            owner,
            before,
            count,
          ]);
          return { steps: steps.map(stepOf).reverse(), oldest };
        }),
    },

    files: {
      add: (me, { id, page, sort, bytes }) =>
        ofFile(
          as(me, async (ask, owner) => {
            const values = [page, owner, id, sort, bytes];
            const call = 'studio.file_add($1, $2, $3, $4, $5)';
            return (await ask<Pick<FileRow, 'state'>>(call, values)).state;
          }),
        ),
      known: (me, ids) => as(me, (ask, owner) => known(ask, owner, ids)),
      here: (me, { id, page }, facts, objects) =>
        ofFile(
          as(me, async (ask, owner) => {
            const { id: _, sort: __, bytes, ...rest } = facts;
            const kept = await ask<{ sort: FileFacts['sort']; bytes: number; facts: Facts }>(
              'studio.file_here($1, $2, $3, $4, $5, $6)',
              [page, owner, id, bytes, json(rest), objects],
            );
            return { ...kept.facts, id, sort: kept.sort, bytes: kept.bytes };
          }),
        ),
    },

    trash: {
      take: (count) =>
        as(NOBODY, async (ask) => {
          return (await ask<{ paths: string[] }>('studio.trash_take($1)', [count])).paths;
        }),
      done: (objects) =>
        as(NOBODY, async (ask) => {
          if (objects.length > 0) await ask('studio.trash_done($1)', [objects]);
        }),
    },

    // What follows comes with the next change to the database: published versions, what stands at an address, and links.
    docs: { add: notYet, get: notYet },
    links: { list: notYet, put: notYet, drop: notYet, byCode: notYet },
    versions: { publish: notYet, list: notYet },
    live: { byName: notYet, of: notYet, isFree: notYet },
    presence,
  };
}

/** What is refused about one file: it went, or its name is somebody else's. */
const ofFile = <T>(work: Promise<T>): Promise<T> =>
  work.catch((error: unknown) => {
    const isFile = error instanceof Refusal && ['gone', 'shape'].includes(error.why);
    throw isFile ? new Refusal('gone', 'This file is gone. Send it again.') : error;
  });

const NOBODY: Me = { secret: null, account: null };
const notYet = async (): Promise<never> => {
  throw isNotHere();
};

/** The browser's secret as the database compares it: the bytes of its hash. */
const ownerOf = (me: Me): Buffer | null =>
  me.secret === null ? null : Buffer.from(me.secret, 'hex');
const json = (value: unknown): string => JSON.stringify(value);

/** One call of the database's, and its one answer. */
type Ask = <T = never>(call: string, values: unknown[]) => Promise<T>;
const asker =
  (tx: Transaction): Ask =>
  async <T>(call: string, values: unknown[]) =>
    (await tx.query<{ answer: unknown }>(`select ${call} as answer`, values)).rows[0]?.answer as T;

type Facts = Omit<FileFacts, 'id' | 'sort' | 'bytes'>;
type FileAnswer = Facts & Pick<FileRow, 'sort' | 'state' | 'bytes'>;
type FilesAnswer = { [id: string]: FileAnswer };
type LiveAnswer = { username: string; v: number; off: boolean } | null;
type PageAnswer = {
  id: string;
  sort: PageSort;
  rev: number;
  doc: Page;
  started: Answers | null;
  kept: boolean;
  made_at: string;
  touched_at: string;
  live: LiveAnswer;
  files: FilesAnswer;
};
type LineAnswer = Pick<PageAnswer, 'id' | 'sort' | 'rev' | 'kept' | 'touched_at' | 'live'> &
  Pick<Page, 'kind' | 'name'>;
type LineOfStep = Pick<Step, 'n' | 'ref' | 'says' | 'at'> & {
  who: Step['by']['who'];
  name: string | null;
  of: string | null;
  undoes: number | null;
};
type StepAnswer = LineOfStep & Pick<Step, 'ops' | 'back'>;
type Listed = { steps: StepAnswer[]; oldest: number | null };
type SinceAnswer = { rev: number; files?: FilesAnswer } & ({ steps: StepAnswer[] } | { doc: Page });
type Written = { ok: boolean; rev: number; refs: { [ref: string]: number } };

const fileOf = (id: string, { sort, state, bytes, ...facts }: FileAnswer): FileRow => ({
  id,
  sort,
  state,
  bytes,
  facts: state === 'here' && sort !== 'doc' ? { ...facts, id, sort, bytes } : null,
});
const rowsOf = (files: FilesAnswer): FileRows =>
  Object.fromEntries(Object.entries(files).map(([id, file]) => [id, fileOf(id, file)]));
const filesHere = (files: FilesAnswer = {}): Files =>
  Object.fromEntries(
    Object.values(rowsOf(files)).flatMap(({ id, facts }) => (facts ? [[id, facts]] : [])),
  );
const liveOf = (live: LiveAnswer): LiveAt | null =>
  live && { name: live.username, v: live.v, off: live.off };

const rowOf = (page: PageAnswer): PageRow => ({
  id: page.id,
  sort: page.sort,
  rev: page.rev,
  page: page.doc,
  files: filesHere(page.files),
  isKept: page.kept,
  live: liveOf(page.live),
  started: page.started,
  made: page.made_at,
  touched: page.touched_at,
});

const lineOf = ({ n, ref, who, name, says, of, undoes, at }: LineOfStep): StepLine => ({
  n,
  ref,
  by: { who, ...(name === null ? {} : { name }) },
  says,
  ...(of === null ? {} : { of }),
  ...(undoes === null ? {} : { undoes }),
  at,
});
const stepOf = (step: StepAnswer): Step => ({
  ...lineOf(step),
  ops: step.ops,
  back: step.back,
});

async function since(ask: Ask, owner: Buffer | null, id: string, from: number): Promise<Since> {
  const answer = await ask<SinceAnswer>('studio.steps_since($1, $2, $3)', [id, owner, from]);
  const { rev } = answer;
  const files = filesHere(answer.files);
  if ('steps' in answer) return { rev, files, steps: answer.steps.map(stepOf) };
  return { rev, files, page: answer.doc, steps: await newest(ask, owner, id, rev, STEPS_OPENED) };
}

/** The newest steps up to a revision, oldest first. Somebody may have written since: theirs come with the next question. */
async function newest(ask: Ask, owner: Buffer | null, id: string, rev: number, count: number) {
  const values = [id, owner, rev + 1, count];
  const { steps } = await ask<Listed>('studio.steps_list($1, $2, $3, $4, true)', values);
  return steps.map(stepOf).reverse();
}

/** So many files may be asked for at once. */
const FILES_ASKED = 500;
async function known(ask: Ask, owner: Buffer | null, ids: readonly string[]): Promise<FileRows> {
  const found: FileRows = {};
  for (let from = 0; from < ids.length; from += FILES_ASKED) {
    const values = [owner, ids.slice(from, from + FILES_ASKED)];
    const { files } = await ask<{ files: FilesAnswer }>('studio.files_known($1, $2)', values);
    Object.assign(found, rowsOf(files));
  }
  return found;
}

/** The page, held until the transaction ends. */
function heldOf(ask: Ask, owner: Buffer | null, row: PageRow): Held {
  const { id } = row;
  let { rev } = row;
  return {
    row,
    files: (ids) => known(ask, owner, ids),
    async lines() {
      const { steps } = await ask<{ steps: LineOfStep[] }>(
        'studio.steps_list($1, $2, null, 2000)',
        [id, owner],
      );
      return steps.map(lineOf).reverse();
    },
    async steps(numbers) {
      if (numbers.length === 0) return [];
      const { steps } = await ask<Listed>('studio.steps_pick($1, $2, $3)', [id, owner, numbers]);
      return steps.map(stepOf);
    },
    async write(page, steps) {
      const sent = steps.map(({ by, ...step }) => ({
        ...step,
        who: by.who,
        name: by.name || undefined,
      }));
      const written = await ask<Written>('studio.steps_write($1, $2, $3, $4, $5)', [
        id,
        owner,
        rev,
        json(page),
        json(sent),
      ]);
      // When all of them were there already it says so as if it had just written them, and the page hasn't moved.
      if (!written.ok || written.rev === rev) return new Map(Object.entries(written.refs));
      rev = written.rev;
      return null;
    },
    since: (from) => since(ask, owner, id, from),
  };
}

/** The line for each limit the database keeps, by what it calls it. */
const FULL: { [limit: string]: string } = {
  pages: 'You have as many pages as you can have. Go on with one of them, or delete one first.',
  drafts: 'You have many pages here already. Go on with one of them, or sign in to keep them.',
  person_bytes: 'Your photos and sounds weigh 100 MB together. Take some off first.',
  file_bytes: 'A file can weigh 20 MB.',
  files_waiting: 'Many files are on their way already. Put some of them on your page first.',
  page_bytes: 'Your page is full. Take something off, or put less in.',
  step_bytes: 'That is too much for one change.',
  beside_bytes: 'There is no more room for that.',
};

/** What the database refused, as the person reads it; null for anything else, which is a mistake of ours. */
function refusalOf(error: unknown): Refusal | null {
  if (error instanceof Refusal) return error;
  if (error instanceof DatabaseBusyError) {
    return new Refusal('busy', 'Many changes at once. Yours is kept, and tried again.');
  }
  const { detail = '' } = error as { detail?: string };
  const code = errorCode(error) ?? '';
  switch (code) {
    case 'P0002':
      // Whether a file may stand there was asked just before, so it went in between: asked again, that is seen.
      return detail === 'file'
        ? new Refusal('busy', 'A photo here has just gone. Try again.')
        : isGone();
    case '42501':
      return isNotYours();
    case 'HZB01':
      return new Refusal('full', FULL[detail] ?? 'There is no more room for that.');
    case 'HZB02':
      return new Refusal('slow-down', 'Many people are starting right now. Try again in a minute.');
    default:
      // Class 22: something in what was sent that can't be kept.
      return code.startsWith('22') ? new Refusal('shape', "This can't be kept as it is.") : null;
  }
}
