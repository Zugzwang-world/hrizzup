import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  apply,
  docsOf,
  type FileFacts,
  type Files,
  type Json,
  LIMITS,
  type Page,
  type Step,
} from '@hrizzup/page';
import { isGone, isNotYours, Refusal } from './refusal.ts';
import type { FileRow, LinkRow, Me, PageRow, Standing, Store, Version } from './store.ts';

/**
 * The stand-in for the database, for development only (`server.ts` never opens it on Vercel). Everything is held in this process and
 * written to one file for each page, so a restart loses nothing. Two requests at once are safe: every function reads and changes what
 * it needs in one go, without waiting in between, and a file is written beside the old one and then takes its place.
 */

type Kept = Omit<PageRow, 'page'> & {
  page: Page;
  secret: string | null;
  first: { n: number; page: Page };
  steps: Step[];
  versions: Version[];
  links: LinkRow[];
  files: FileRow[];
  docs: { id: string; body: Json }[];
};
type Account = { name: string; page: string; v: number };

const VERSIONS_KEPT = 20;
const DRAFTS_EACH = 20;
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
    (me.account !== null && kept.account === me.account) ||
    (me.secret !== null && kept.account === null && kept.secret === me.secret);

  function mine(me: Me, id: string): Kept {
    const kept = pages.get(id);
    if (!kept) throw isGone();
    if (!holds(me, kept)) throw isNotYours();
    return kept;
  }
  const row = ({ id, sort, rev, page, account, started, made, touched }: Kept): PageRow => ({
    id,
    sort,
    rev,
    page,
    account,
    started,
    made,
    touched,
  });
  const fileOf = (id: string): [Kept, FileRow] | null => {
    for (const kept of pages.values()) {
      const file = kept.files.find((one) => one.id === id);
      if (file) return [kept, file];
    }
    return null;
  };
  const standing = (kept: Kept, name: string, link: LinkRow, v: number): Standing | null => {
    const version = kept.versions.find((one) => one.v === v);
    return version ? { id: kept.id, name, version, link } : null;
  };
  /** The name and version at which a page stands, if it does. */
  const liveOf = (page: string): Account | undefined =>
    [...accounts.values()].find((one) => one.page === page);
  const now = () => new Date().toISOString();

  return {
    pages: {
      async start(me, { id, page, started, sort }) {
        const drafts = [...pages.values()].filter((kept) => holds(me, kept) && !kept.account);
        if (drafts.length >= DRAFTS_EACH) {
          throw new Refusal(
            'full',
            `You have ${DRAFTS_EACH} pages here already. Go on with one of them.`,
          );
        }
        const at = now();
        const kept: Kept = {
          id,
          sort,
          rev: 0,
          page,
          account: null,
          secret: me.secret,
          started,
          made: at,
          touched: at,
          first: { n: 0, page },
          steps: [],
          versions: [],
          links: [],
          files: [],
          docs: [],
        };
        pages.set(id, kept);
        save(kept);
      },
      async get(me, id) {
        return row(mine(me, id));
      },
      async list(me) {
        return [...pages.values()]
          .filter((kept) => holds(me, kept))
          .sort((a, b) => b.touched.localeCompare(a.touched))
          .map(row);
      },
      async keep(me) {
        if (me.account === null || me.secret === null) return;
        for (const kept of pages.values()) {
          if (kept.account === null && kept.secret === me.secret) {
            kept.account = me.account;
            kept.secret = null;
            save(kept);
          }
        }
      },
    },

    steps: {
      async write(me, id, was, page, steps) {
        const kept = mine(me, id);
        if (kept.rev !== was) return false;
        kept.page = page;
        kept.steps.push(...steps);
        kept.rev = was + steps.length;
        kept.touched = now();
        const over = kept.steps.length - LIMITS.steps;
        if (over > 0) {
          for (const step of kept.steps.splice(0, over)) {
            kept.first = { n: step.n, page: apply(kept.first.page, step.ops).page };
          }
        }
        save(kept);
        return true;
      },
      async since(me, id, rev) {
        const kept = mine(me, id);
        if (rev < kept.first.n || rev > kept.rev) return null;
        return kept.steps.filter((step) => step.n > rev);
      },
      async list(me, id) {
        const kept = mine(me, id);
        return { first: kept.first.page, steps: [...kept.steps] };
      },
    },

    files: {
      async add(me, file) {
        const kept = mine(me, file.page);
        kept.files.push({ ...file, state: 'coming', facts: null });
        save(kept);
      },
      async get(me, id) {
        const found = fileOf(id);
        if (!found) throw new Refusal('gone', 'This file is gone.');
        if (!holds(me, found[0])) throw isNotYours();
        return found[1];
      },
      async here(me, id, facts) {
        const found = fileOf(id);
        if (!found) throw new Refusal('gone', 'This file is gone.');
        const [kept, file] = found;
        if (!holds(me, kept)) throw isNotYours();
        file.state = 'here';
        file.facts = facts;
        save(kept);
      },
      async facts(ids) {
        const out: Files = {};
        for (const id of ids) {
          const facts = fileOf(id)?.[1].facts;
          if (facts) out[id] = facts;
        }
        return out;
      },
      async of(me, page) {
        const here = mine(me, page).files.map((file) => file.facts);
        return Object.fromEntries(
          here
            .filter((facts): facts is FileFacts => facts !== null)
            .map((facts) => [facts.id, facts]),
        );
      },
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
