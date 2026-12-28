import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  bytesOf,
  docsOf,
  type FileFacts,
  type Files,
  filesOf,
  type Json,
  LIMITS,
  type Step,
} from '@hrizzup/page';
import { PERSON_BYTES } from './files.ts';
import { isGone, isNotYours, Refusal } from './refusal.ts';
import {
  type FileRow,
  type FileRows,
  type Held,
  type LinkRow,
  type LiveAt,
  type Me,
  type PageRow,
  type Since,
  STEPS_OPENED,
  type Standing,
  type Store,
  type Version,
} from './store.ts';

/**
 * The stand-in for the database, for development only (`server.ts` never opens it on Vercel). Everything is held in this process and
 * written to one file for each page, so a restart loses nothing. Two requests at once are safe: every function reads and changes what
 * it needs in one go, without waiting in between, and a file is written beside the old one and then takes its place.
 */

type Kept = Omit<PageRow, 'files' | 'live' | 'isKept'> & {
  /** Whose it is: a signed-in person's, or this browser's until then. */
  account: string | null;
  secret: string | null;
  steps: Step[];
  versions: Version[];
  links: LinkRow[];
  files: FileRow[];
  docs: { id: string; body: Json }[];
};
type Account = { name: string; page: string; v: number };

const VERSIONS_KEPT = 20;
const DRAFTS_EACH = 20;
const FILES_WAITING = 40;
/** Steps answered as steps; after more of them the whole page is shorter. */
const STEPS_ANSWERED = 200;
/** A screen that hasn't asked for this long has gone. */
const HERE_FOR = 15_000;

export function memoryStore(folder: string): Store {
  // The notes for the build: without them it packs every file of the project that could be meant here.
  const pagesIn = join(/* turbopackIgnore: true */ folder, 'pages');
  const accountsIn = join(/* turbopackIgnore: true */ folder, 'accounts.json');
  mkdirSync(pagesIn, { recursive: true });

  const pages = new Map<string, Kept>();
  for (const file of readdirSync(/* turbopackIgnore: true */ pagesIn).filter((name) =>
    name.endsWith('.json'),
  )) {
    const kept = JSON.parse(
      readFileSync(/* turbopackIgnore: true */ `${pagesIn}/${file}`, 'utf8'),
    ) as Kept;
    pages.set(kept.id, kept);
  }
  const accounts = new Map<string, Account>(read(accountsIn));
  const screens = new Map<string, Map<string, number>>();
  /** Files that came before there was a page, each with the browser that sent it. Gone with a restart. */
  const waiting = new Map<string, { secret: string | null; file: FileRow }>();

  function read(path: string): [string, Account][] {
    try {
      return JSON.parse(readFileSync(/* turbopackIgnore: true */ path, 'utf8'));
    } catch {
      return [];
    }
  }
  function write(path: string, value: unknown) {
    const beside = `${path}.new`;
    writeFileSync(beside, JSON.stringify(value));
    renameSync(beside, path);
  }
  const save = (kept: Kept) => write(`${pagesIn}/${kept.id}.json`, kept);

  const holds = (me: Me, kept: Kept) =>
    kept.account === null
      ? me.secret !== null && kept.secret === me.secret
      : kept.account === me.account;

  function mine(me: Me, id: string): Kept {
    const kept = pages.get(id);
    if (!kept) throw isGone();
    if (!holds(me, kept)) throw isNotYours();
    return kept;
  }
  const liveAt = (page: string): LiveAt | null => {
    const at = liveOf(page);
    return at ? { name: at.name, v: at.v, off: false } : null;
  };
  const here = (files: readonly FileRow[]): Files =>
    Object.fromEntries(
      files
        .map((file) => file.facts)
        .filter((facts): facts is FileFacts => facts !== null)
        .map((facts) => [facts.id, facts]),
    );
  const row = (kept: Kept): PageRow => {
    const { id, sort, rev, page, account, started, made, touched, files } = kept;
    const more = { files: here(files), isKept: account !== null, live: liveAt(id) };
    return { id, sort, rev, page, started, made, touched, ...more };
  };
  const known = (me: Me, ids: readonly string[]): FileRows => {
    const mine = [...pages.values()].filter((kept) => holds(me, kept));
    const sent = [...waiting.values()].filter(
      (one) => me.secret !== null && one.secret === me.secret,
    );
    const docs = mine.flatMap((kept) =>
      kept.docs.map(
        ({ id, body }): FileRow => ({
          id,
          sort: 'doc',
          state: 'here',
          bytes: bytesOf(body),
          facts: null,
        }),
      ),
    );
    const files = [...mine.flatMap((kept) => kept.files), ...sent.map((one) => one.file), ...docs];
    return Object.fromEntries(
      files.filter((file) => ids.includes(file.id)).map((file) => [file.id, file]),
    );
  };
  const since = (kept: Kept, rev: number): Since => {
    const answer = { rev: kept.rev, files: here(kept.files) };
    const steps = kept.steps.filter((step) => step.n > rev);
    const isWhole = rev <= kept.rev && steps.length === kept.rev - rev;
    if (isWhole && steps.length <= STEPS_ANSWERED) return { ...answer, steps };
    return { ...answer, page: kept.page, steps: kept.steps.slice(-STEPS_OPENED) };
  };
  const standing = (kept: Kept, name: string, link: LinkRow, v: number): Standing | null => {
    const version = kept.versions.find((one) => one.v === v);
    return version ? { id: kept.id, name, version, link } : null;
  };
  /** The name and version at which a page stands, if it does. */
  const liveOf = (page: string): Account | undefined =>
    [...accounts.values()].find((one) => one.page === page);
  const now = () => new Date().toISOString();

  /** A file somebody puts on a page is that page's too from then on. */
  const take = (me: Me, kept: Kept, files: readonly string[] = []) => {
    const own = new Set(kept.files.map((file) => file.id));
    const more = [...filesOf(kept.page), ...files].filter((id) => !own.has(id));
    kept.files.push(...Object.values(known(me, more)));
    for (const id of more) waiting.delete(id);
  };

  /** Whoever changes a page waits for the one before. */
  const lines = new Map<string, Promise<unknown>>();
  const held = (me: Me, kept: Kept): Held => {
    const at = row(kept);
    return {
      row: at,
      async files(ids) {
        const own = kept.files.filter((file) => ids.includes(file.id));
        return { ...known(me, ids), ...Object.fromEntries(own.map((file) => [file.id, file])) };
      },
      async lines() {
        return kept.steps.map(({ ops: _, back: __, ...line }) => line);
      },
      async steps(numbers) {
        return kept.steps.filter((step) => numbers.includes(step.n));
      },
      async write(page, steps) {
        const there = kept.steps.filter((one) => steps.some((step) => step.ref === one.ref));
        if (there.length > 0) return new Map(there.map((step) => [step.ref, step.n]));
        kept.page = page;
        take(me, kept);
        kept.touched = now();
        for (const step of steps) {
          kept.rev += 1;
          kept.steps.push({ ...step, n: kept.rev, at: kept.touched });
        }
        kept.steps.splice(0, Math.max(0, kept.steps.length - LIMITS.steps));
        save(kept);
        return null;
      },
      async since(rev) {
        return since(kept, rev);
      },
    };
  };

  return {
    pages: {
      async start(me, { id, page, started, sort, files }) {
        const mine = [...pages.values()].filter((kept) => holds(me, kept));
        if (mine.length >= DRAFTS_EACH) {
          throw new Refusal(
            'full',
            `You have ${DRAFTS_EACH} pages here already. Go on with one of them.`,
          );
        }
        const at = now();
        const { account } = me;
        const kept: Kept = {
          id,
          sort,
          rev: 0,
          page,
          account,
          secret: account === null ? me.secret : null,
          started,
          made: at,
          touched: at,
          steps: [],
          versions: [],
          links: [],
          files: [],
          docs: [],
        };
        take(me, kept, files);
        pages.set(id, kept);
        save(kept);
      },
      async owns(me, id) {
        mine(me, id);
      },
      async get(me, id) {
        return row(mine(me, id));
      },
      async open(me, id, count) {
        const kept = mine(me, id);
        return { row: row(kept), steps: kept.steps.slice(-count) };
      },
      async list(me) {
        return [...pages.values()]
          .filter((kept) => holds(me, kept))
          .sort((a, b) => b.touched.localeCompare(a.touched))
          .map((kept) => {
            const { id, sort, rev, isKept, live, touched, page } = row(kept);
            return { id, sort, rev, isKept, live, touched, kind: page.kind, name: page.name };
          });
      },
      async keep(me) {
        if (me.account === null) throw new Refusal('sign-in', 'Sign in to keep your page.');
        const own = [...pages.values()].filter(
          (kept) => kept.account === null && kept.secret === me.secret,
        );
        for (const kept of own) {
          kept.account = me.account;
          kept.secret = null;
          save(kept);
        }
        return own.map((kept) => kept.id);
      },
      async hold(me, id, work) {
        const before = lines.get(id) ?? Promise.resolve();
        const mineNow = before.then(() => work(held(me, mine(me, id))));
        lines.set(
          id,
          mineNow.catch(() => undefined),
        );
        return mineNow;
      },
    },

    steps: {
      async since(me, id, rev) {
        return since(mine(me, id), rev);
      },
      async list(me, id, before, count) {
        const { steps } = mine(me, id);
        const some = before === null ? steps : steps.filter((step) => step.n < before);
        return { steps: some.slice(-count), oldest: steps[0]?.n ?? null };
      },
    },

    files: {
      async add(me, { id, page, sort, bytes }) {
        const kept = page === null ? null : mine(me, page);
        const sent = [...waiting.values()].filter((one) => one.secret === me.secret);
        const had = kept
          ? kept.files.find((one) => one.id === id)
          : sent.find((one) => one.file.id === id)?.file;
        if (had) return had.state;
        const isTaken = [...pages.values()].some((one) => one.files.some((file) => file.id === id));
        if (isTaken || waiting.has(id))
          throw new Refusal('gone', 'This file is gone. Send it again.');
        if (!kept && sent.length >= FILES_WAITING) {
          throw new Refusal('full', 'Many files wait for a page already. Put those on one first.');
        }
        const own = [...pages.values()].filter((one) => holds(me, one)).flatMap((one) => one.files);
        const all = new Map(
          [...own, ...sent.map((one) => one.file)].map((one) => [one.id, one.bytes]),
        );
        if ([...all.values()].reduce((sum, one) => sum + one, bytes) > PERSON_BYTES) {
          throw new Refusal('full', 'Your files weigh 100 MB together. Take one off first.');
        }
        const file: FileRow = { id, sort, bytes, state: 'coming', facts: null };
        if (kept) {
          kept.files.push(file);
          save(kept);
        } else {
          waiting.set(id, { secret: me.secret, file });
        }
        return file.state;
      },
      async known(me, ids) {
        return known(me, ids);
      },
      async here(me, { id, page }, facts) {
        const kept = page === null ? null : mine(me, page);
        const sent = waiting.get(id);
        const file = kept
          ? kept.files.find((one) => one.id === id)
          : sent?.secret === me.secret && sent?.file;
        if (!file) throw new Refusal('gone', 'This file is gone. Send it again.');
        if (file.facts) return file.facts;
        Object.assign(file, { state: 'here', facts, bytes: facts.bytes });
        if (kept) save(kept);
        return facts;
      },
    },

    // Nothing is ever thrown away in a folder of its own.
    trash: {
      async take() {
        return [];
      },
      async done() {},
    },

    docs: {
      async add(me, page, id, body) {
        const kept = mine(me, page);
        kept.docs.push({ id, body });
        save(kept);
      },
      async get(me, id) {
        for (const kept of pages.values()) {
          const doc = kept.docs.find((one) => one.id === id);
          if (!doc) continue;
          const at = liveOf(kept.id);
          const version = at && kept.versions.find((one) => one.v === at.v);
          if (holds(me, kept) || (version && docsOf(version.page).includes(id))) return doc.body;
        }
        throw new Refusal('gone', 'This is gone.');
      },
    },

    links: {
      async list(me, page) {
        return [...mine(me, page).links];
      },
      async put(me, page, link) {
        const kept = mine(me, page);
        const at = kept.links.findIndex((one) => one.id === link.id);
        if (at < 0) kept.links.push(link);
        else kept.links[at] = link;
        save(kept);
      },
      async drop(me, page, link) {
        const kept = mine(me, page);
        kept.links = kept.links.filter((one) => one.id !== link);
        save(kept);
      },
      async byCode(code) {
        for (const kept of pages.values()) {
          const link = kept.links.find((one) => one.sort === 'private' && one.code === code);
          const at = link && liveOf(kept.id);
          if (at) return standing(kept, at.name, link, at.v);
        }
        return null;
      },
    },

    versions: {
      async publish(me, id, { name, page, files, says, links }) {
        const kept = mine(me, id);
        if (me.account === null) throw new Refusal('sign-in', 'Sign in to publish your page.');
        const had = accounts.get(me.account);
        const taken = [...accounts].some(([who, one]) => one.name === name && who !== me.account);
        if (taken) throw new Refusal('full', 'Somebody has that name already.');
        if (had && had.name !== name) {
          throw new Refusal('locked', `Your page stands at ${had.name}. Publish it there.`);
        }
        const version = { v: (kept.versions.at(-1)?.v ?? 0) + 1, page, files, says, at: now() };
        kept.versions = [...kept.versions, version].slice(-VERSIONS_KEPT);
        kept.links = links;
        kept.account = me.account;
        kept.secret = null;
        accounts.set(me.account, { name, page: id, v: version.v });
        save(kept);
        write(accountsIn, [...accounts]);
        return { v: version.v, at: version.at };
      },
      async list(me, id) {
        return [...mine(me, id).versions];
      },
    },

    live: {
      async byName(name) {
        const at = [...accounts.values()].find((one) => one.name === name);
        const kept = at && pages.get(at.page);
        const link = kept?.links.find((one) => one.sort === 'main');
        return at && kept && link ? standing(kept, at.name, link, at.v) : null;
      },
      async of(account) {
        return accounts.get(account) ?? null;
      },
      async isFree(name, account) {
        return ![...accounts].some(([who, one]) => one.name === name && who !== account);
      },
    },

    presence: {
      async seen(me, page, screen) {
        mine(me, page);
        const here = screens.get(page) ?? new Map<string, number>();
        screens.set(page, here);
        const at = Date.now();
        here.set(screen, at);
        for (const [one, last] of here) if (at - last > HERE_FOR) here.delete(one);
        return { screens: here.size };
      },
    },
  };
}
