import { randomUUID } from 'node:crypto';
import { DatabaseBusyError, errorCode, type Transaction, transaction } from '@hrizzup/db';
import type { Answers, FileFacts, Files, Link, Page, Step, Switches } from '@hrizzup/page';
import type { Pool } from 'pg';
import type { PublicPageAnswer } from '@/lib/identity/answer.ts';
import type { Purge } from '@/lib/identity/purge.ts';
import { PAGE_READ_TIMEOUT_MS } from '@/lib/identity/timing.ts';
import {
  isGone,
  isNotHere,
  isNotTheirAddress,
  isNotYours,
  isTaken,
  Refusal,
  standsAt,
  type Why,
} from './refusal.ts';
import {
  type FileRow,
  type FileRows,
  type Held,
  type LinkChange,
  type LiveAt,
  type Me,
  type PageRow,
  type PageSort,
  type Placed,
  type Presence,
  type Since,
  STEPS_OPENED,
  type Standing,
  type StepLine,
  type Store,
  type VersionLine,
} from './store.ts';

/**
 * The builder's store on the database (docs/design/studio-database.md; `infra/supabase/migrations/*_studio_*.sql`). Every function is
 * one transaction as the app's own role, and the database decides whose a page is: the signed-in person's, or that of the browser
 * whose secret's hash came along. What it refuses becomes a `Refusal`, with the line the person reads.
 */
export function databaseStore(pool: Pick<Pool, 'connect'>, presence: Presence): Store {
  /** One transaction as whoever asks. */
  async function as<T>(
    me: Me,
    work: (ask: Ask, owner: Buffer | null) => Promise<T>,
    busy = "Many changes at once, so this didn't go through. Try again.",
  ): Promise<T> {
    try {
      return await transaction(pool, (tx) => work(asker(tx), ownerOf(me)), { account: me.account });
    } catch (error) {
      if (error instanceof DatabaseBusyError) throw new Refusal('busy', busy);
      throw refusalOf(error) ?? error;
    }
  }
  /** What a visitor's page is made from, read as nobody. It says nothing in time or it fails: a failure is never "not found". */
  const asVisitor = <T>(call: string, values: unknown[]): Promise<T> =>
    transaction(pool, (tx) => asker(tx)<T>(call, values), {
      account: null,
      statementTimeoutMs: PAGE_READ_TIMEOUT_MS,
    });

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
        as(
          me,
          async (ask, owner) => {
            const row = rowOf(await ask('studio.page_get($1, $2, true)', [id, owner]));
            return work(heldOf(ask, owner, row));
          },
          // The studio sends steps again by itself.
          'Many changes at once. Yours is kept, and tried again.',
        ),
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

    // Long texts of elements come with their place in storage.
    docs: { add: notYet, get: notYet },

    links: {
      list: (me, page) =>
        as(me, async (ask, owner) => {
          const call = 'studio.links_list($1, $2)';
          const answer = await ask<{ links: LinkAnswer[]; live: LiveAnswer }>(call, [page, owner]);
          return { links: answer.links.map(linkOf), live: liveOf(answer.live) };
        }),
      make: (me, page, { id, name, code, show, hide, ends = null }) =>
        as(me, async (ask, owner) => {
          const values = [page, owner, id, name, code, show, hide, ends];
          const call = 'studio.link_make($1, $2, $3, $4, $5, $6, $7, $8)';
          return linkOf((await ask<{ link: LinkAnswer }>(call, values)).link);
        }),
      set: (me, page, link, change) =>
        ofAddress(
          as(me, async (ask, owner) => {
            const values = [page, owner, link, json(changeOf(change))];
            const call = 'studio.link_set($1, $2, $3, $4)';
            const answer = await ask<{ link: LinkAnswer; purge: Purge }>(call, values);
            return { link: linkOf(answer.link), purge: answer.purge };
          }),
        ),
      drop: (me, page, link) =>
        as(me, async (ask, owner) => {
          await ask('studio.link_drop($1, $2, $3)', [page, owner, link]);
        }),
    },

    versions: {
      async publish(me, id, { rev, name, replace, says }) {
        // One name for this asking, so a connection that breaks after it was written doesn't publish twice.
        const request = randomUUID();
        return ofAddress(
          as(me, async (ask, owner) => {
            const values = [request, id, owner, rev, name, replace, says];
            const call = 'studio.page_publish($1, $2, $3, $4, $5, $6, $7)';
            const answer = await ask<PlacedAnswer & { ok: boolean }>(call, values);
            return answer.ok ? placedOf(answer) : null;
          }),
        );
      },
      list: (me, id) =>
        as(me, async (ask, owner) => {
          const call = 'studio.page_versions($1, $2)';
          return (await ask<{ versions: VersionLine[] }>(call, [id, owner])).versions;
        }),
      get: (me, id, v) =>
        as(me, async (ask, owner) => {
          const call = 'studio.page_version($1, $2, $3)';
          const answer = await ask<VersionLine & Whole>(call, [id, owner, v]);
          const { doc, files, ...line } = answer;
          return { ...line, page: doc, files: filesOf(files) };
        }),
      hide: (me, id, off) =>
        ofAddress(
          as(me, async (ask, owner) =>
            placedOf(await ask<PlacedAnswer>('studio.page_hide($1, $2, $3)', [id, owner, off])),
          ),
        ),
    },

    live: {
      async at(name, word) {
        const answer = await asVisitor<PublicPageAnswer | (StandingAnswer & AtName)>(
          'studio.public_page($1, $2)',
          [name, word],
        );
        if (!answer) throw new Error('The database answered nothing for a public page');
        return 'format' in answer
          ? { ...standingOf(answer), account: answer.account.id }
          : { other: answer };
      },
      async behind(code) {
        const answer = await asVisitor<{ found: false } | StandingAnswer>('studio.link_page($1)', [
          code,
        ]);
        return answer.found ? standingOf(answer) : null;
      },
      mine: (me) =>
        me.account === null
          ? Promise.resolve([])
          : as(me, async (ask) => {
              const { accounts } = await ask<{ accounts: AccountAnswer[] }>(
                'identity.my_accounts()',
                [],
              );
              return accounts
                .filter(({ role }) => role !== 'editor')
                .map(({ account: { username, kind } }) => ({ name: username, kind }));
            }),
      free: (names) =>
        as(NOBODY, async (ask) => {
          const call = `(select coalesce(jsonb_agg(n) filter (where (identity.username_available(n) ->> 'available')::boolean), '[]')
                         from unnest($1::text[]) n)`;
          const free = await ask<string[]>(call, [names]);
          return names.filter((name) => free.includes(name));
        }),
    },
    presence,
  };
}

/** What is refused about one file: it went, or its name is somebody else's. */
const ofFile = <T>(work: Promise<T>): Promise<T> =>
  work.catch((error: unknown) => {
    const isFile = error instanceof Refusal && ['gone', 'shape'].includes(error.why);
    throw isFile ? new Refusal('gone', 'This file is gone. Send it again.') : error;
  });

/**
 * A change to what stands at an address. Whose the page is was asked before the call, so what is refused now is the address: they were
 * taken off the shop or organisation that has it.
 */
const ofAddress = <T>(work: Promise<T>): Promise<T> =>
  work.catch((error: unknown) => {
    throw error instanceof Refusal && error.why === 'not-yours' ? isNotTheirAddress() : error;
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
/** A version holds only files that had arrived, each as it was then. */
type Whole = { doc: Page; files: { [id: string]: Facts & Pick<FileFacts, 'sort' | 'bytes'> } };
type LinkAnswer = Pick<Link, 'id' | 'sort' | 'name' | 'show' | 'hide'> & {
  code: string | null;
  new_things: Link['news'];
  ends_at: string | null;
  off: boolean;
  made_at: string;
};
type PlacedAnswer = { live: (NonNullable<LiveAnswer> & { at: string }) | null; purge: Purge };
type StandingAnswer = Whole & {
  found: true;
  format: 2;
  link: Pick<LinkAnswer, 'show' | 'hide' | 'new_things'>;
};
type AtName = { account: { id: string } };
type AccountAnswer = {
  role: 'owner' | 'admin' | 'editor';
  account: { username: string; kind: Page['kind'] };
};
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
const filesOf = (files: Whole['files']): Files =>
  Object.fromEntries(Object.entries(files).map(([id, facts]) => [id, { ...facts, id }]));
const liveOf = (live: LiveAnswer): LiveAt | null =>
  live && { name: live.username, v: live.v, off: live.off };

const linkOf = ({ code, new_things, ends_at, off, made_at, ...link }: LinkAnswer): Link => ({
  ...link,
  news: new_things,
  made: made_at,
  ...(code === null ? {} : { code }),
  ...(ends_at === null ? {} : { ends: ends_at }),
  ...(off ? { off } : {}),
});
/** What isn't there is left as it was. */
const changeOf = ({ news, ends, ...change }: LinkChange) => ({
  ...change,
  new_things: news,
  ends_at: ends,
});
const placedOf = ({ live, purge }: PlacedAnswer): Placed => ({
  live: live && { name: live.username, v: live.v, off: live.off, at: live.at },
  purge,
});
const switchesOf = ({ show, hide, new_things }: StandingAnswer['link']): Switches => ({
  show,
  hide,
  news: new_things,
});
const standingOf = ({ doc, files, link }: StandingAnswer): Standing => ({
  page: doc,
  files: filesOf(files),
  link: switchesOf(link),
});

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
  links: 'A page can have 50 links. Throw one away first.',
};
/** What went while somebody was looking at it. */
const GONE: { [what: string]: readonly [Why, string] } = {
  // Whether a file may stand there was asked just before, so it went in between: asked again, that is seen.
  file: ['busy', 'A photo here has just gone. Try again.'],
  link: ['gone', 'This link is gone.'],
  version: ['gone', 'This version is gone.'],
  live: ['gone', "This page isn't published."],
};
/** Why somebody can't have an address, or one more. */
const NO_ADDRESS: { [reason: string]: readonly [Why, string] } = {
  reserved: ['full', "That name can't be used. Hrizzup keeps it for itself."],
  person_account: ['locked', 'You have an address already. Publish your page there.'],
  owned_accounts: ['full', 'You have as many addresses as one person can have.'],
  per_day: ['slow-down', 'That is a lot of new addresses for one day. Try again tomorrow.'],
};
const TAKEN = ['full', "That name can't be used. Somebody has it."] as const;

/** What the database refused, as the person reads it; null for anything else, which is a mistake of ours. */
function refusalOf(error: unknown): Refusal | null {
  if (error instanceof Refusal) return error;
  const { detail = '' } = error as { detail?: string };
  const code = errorCode(error) ?? '';
  switch (code) {
    case 'P0002':
      return GONE[detail] ? new Refusal(...GONE[detail]) : isGone();
    case '42501':
      return isNotYours();
    case 'HZB01':
      return new Refusal('full', FULL[detail] ?? 'There is no more room for that.');
    case 'HZB03':
      return isTaken();
    case 'HZB04':
      return standsAt(detail);
    case 'HZI01':
    case 'HZI03':
      return new Refusal(...(NO_ADDRESS[detail] ?? TAKEN));
    case 'HZI04':
      return new Refusal('locked', 'Confirm your mail address first. Then publish.');
    case 'HZB02':
      return new Refusal('slow-down', 'Many people are starting right now. Try again in a minute.');
    default:
      // Class 22: something in what was sent that can't be kept.
      return code.startsWith('22') ? new Refusal('shape', "This can't be kept as it is.") : null;
  }
}
