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
  type Link,
  newId,
  type Step,
  same,
  switched,
} from '@hrizzup/page';
import { PERSON_BYTES } from './files.ts';
import { isGone, isNotYours, isTaken, Refusal, standsAt } from './refusal.ts';
import {
  type FileRow,
  type FileRows,
  type Held,
  type LiveAt,
  type Me,
  type PageRow,
  type Placed,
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
  links: Link[];
  files: FileRow[];
  docs: { id: string; body: Json }[];
};
type Account = {
  name: string;
  kind: PageRow['page']['kind'];
  page: string;
  v: number;
  off: boolean;
};
const NOTHING_OLD = { account: null, names: [], directory: false };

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
    return at ? { name: at.name, v: at.v, off: at.off } : null;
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
  const standing = (kept: Kept, link: Link, v: number): Standing | null => {
    const version = kept.versions.find((one) => one.v === v);
    return version ? { page: version.page, files: version.files, link } : null;
  };
  const isOpen = (link: Link) =>
    link.off !== true && (link.ends === undefined || new Date(link.ends) > new Date());
  const linkIn = (kept: Kept, id: string) => {
    const link = kept.links.find((one) => one.id === id);
    if (!link) throw new Refusal('gone', 'This link is gone.');
    return link;
  };
  /** Which copies of a page are old, by the name it stands at. */
  const placed = (page: string): Placed => {
    const at = liveOf(page);
    const version = pages.get(page)?.versions.find((one) => one.v === at?.v);
    return {
      live: at && version ? { name: at.name, v: at.v, off: at.off, at: version.at } : null,
      purge: at ? { account: null, names: [at.name], directory: false } : NOTHING_OLD,
    };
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
          links: [
            {
              id: newId('link'),
              name: 'Everybody',
              sort: 'main',
              show: [],
              hide: [],
              news: 'show',
              made: at,
            },
          ],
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
        return { links: [...mine(me, page).links], live: row(mine(me, page)).live };
      },
      async make(me, page, link) {
        const kept = mine(me, page);
        const had = kept.links.find((one) => one.id === link.id);
        if (had) return had;
        if (link.show.some((key) => link.hide.includes(key))) {
          throw new Refusal('shape', "This can't be kept as it is.");
        }
        if (kept.links.length > LIMITS.privateLinks) {
          throw new Refusal('full', 'A page can have 50 links. Throw one away first.');
        }
        const made: Link = { ...link, sort: 'private', news: 'hide', made: now() };
        kept.links.push(made);
        save(kept);
        return made;
      },
      async set(me, page, id, { show, hide, ends, ...rest }) {
        const kept = mine(me, page);
        const { ends: until, ...was } = linkIn(kept, id);
        const end = ends === undefined ? until : (ends ?? undefined);
        const link: Link = {
          ...switched({ ...was, ...rest }, { show, hide }),
          ...(end === undefined ? {} : { ends: end }),
        };
        kept.links = kept.links.map((one) => (one.id === id ? link : one));
        save(kept);
        return { link, purge: link.sort === 'main' ? placed(page).purge : NOTHING_OLD };
      },
      async drop(me, page, id) {
        const kept = mine(me, page);
        if (linkIn(kept, id).sort === 'main') throw new Refusal('gone', 'This link is gone.');
        kept.links = kept.links.filter((one) => one.id !== id);
        save(kept);
      },
    },

    versions: {
      async publish(me, id, { rev, name, replace, says }) {
        const kept = mine(me, id);
        const who = me.account;
        if (who === null) throw new Refusal('sign-in', 'Sign in to publish your page.');
        if (rev !== kept.rev) return null;
        // One account has one address here, which is as much as a stand-in needs.
        const had = accounts.get(who);
        if ([...accounts].some(([other, one]) => one.name === name && other !== who)) {
          throw new Refusal('full', "That name can't be used. Somebody has it.");
        }
        if (had?.page === id && had.name !== name) throw standsAt(had.name);
        if (had && had.name !== name) {
          throw new Refusal('locked', 'You have an address already. Publish your page there.');
        }
        if (had && had.page !== id && pages.has(had.page) && !replace) throw isTaken();
        const last = kept.versions.at(-1);
        const v = (last?.v ?? 0) + 1;
        const files = here(kept.files.filter((file) => filesOf(kept.page).includes(file.id)));
        if (
          had?.page === id &&
          last?.v === had.v &&
          same([last.page, last.files], [kept.page, files])
        ) {
          // As it stands already: it is only put back on its address.
          had.off = false;
          write(accountsIn, [...accounts]);
          return placed(id);
        }
        const version = { v, rev, page: kept.page, files, says, at: now() };
        kept.versions = [...kept.versions, version].slice(-VERSIONS_KEPT);
        kept.account = who;
        kept.secret = null;
        accounts.set(who, { name, kind: kept.page.kind, page: id, v, off: false });
        save(kept);
        write(accountsIn, [...accounts]);
        return placed(id);
      },
      async list(me, id) {
        return mine(me, id)
          .versions.map(({ page: _, files: __, ...line }) => line)
          .reverse();
      },
      async get(me, id, v) {
        const version = mine(me, id).versions.find((one) => one.v === v);
        if (!version) throw new Refusal('gone', 'This version is gone.');
        return version;
      },
      async hide(me, id, off) {
        mine(me, id);
        const at = liveOf(id);
        if (!at) throw new Refusal('gone', "This page isn't published.");
        at.off = off;
        write(accountsIn, [...accounts]);
        return placed(id);
      },
    },

    live: {
      async at(name) {
        const at = [...accounts.values()].find((one) => one.name === name);
        const kept = at && pages.get(at.page);
        const link = kept?.links.find((one) => one.sort === 'main');
        if (!at || !kept || !link) return { other: { found: false, reason: 'no_name' } };
        const found = at.off || !isOpen(link) ? null : standing(kept, link, at.v);
        return found ?? { other: { found: false, reason: 'unpublished' } };
      },
      async behind(code) {
        for (const kept of pages.values()) {
          const link = kept.links.find((one) => one.sort === 'private' && one.code === code);
          const at = link && liveOf(kept.id);
          if (at) return at.off || !isOpen(link) ? null : standing(kept, link, at.v);
        }
        return null;
      },
      async mine(me) {
        const own = me.account === null ? undefined : accounts.get(me.account);
        return own ? [{ name: own.name, kind: own.kind }] : [];
      },
      async free(names) {
        const had = new Set([...accounts.values()].map((one) => one.name));
        return names.filter((name) => !had.has(name));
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
