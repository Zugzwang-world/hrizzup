import { createHash, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Records } from '@hrizzup/page';
import { shelf as empty } from '@hrizzup/shelf/all';
import pg from 'pg';
import type { Purge } from '@/lib/identity/purge.ts';
import { localDatabaseOrThrow } from '@/lib/social/local-database.ts';
import type { Caller, Done } from './call.ts';
import type { CallName } from './calls/index.ts';
import { folderPlace, type Place } from './files.ts';
import { handle } from './handle.ts';
import type { Studio } from './server.ts';
import type { Me, Store } from './store.ts';
import { databaseStore } from './store-database.ts';
import { memoryStore } from './store-memory.ts';

type Tested = Studio & {
  files: Place;
  /** What visitors' copies were cleared of, in order. */
  cleared: Purge[];
};
/** Clearing, written down instead of done: outside Next.js there is nothing to clear. */
const clearing = () => {
  const cleared: Purge[] = [];
  return { cleared, clear: async (purge: Purge) => cleared.push(purge) > 0 };
};
export type StudioTested = {
  folder: string;
  set: Tested;
  /** The same again, as after a restart. */
  open(): Tested;
  away(): Promise<void>;
};

/**
 * With an address here (a database on this machine, its migrations applied), the same tests run on the real store, one file at a time:
 *
 *   SOCIAL_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:55322/postgres \
 *     pnpm --filter @hrizzup/web exec vitest run --no-file-parallelism --testTimeout 60000 lib/studio
 */
const address = process.env.SOCIAL_DATABASE_URL;
export const isOnDatabase = address !== undefined;

/** The builder's server side for a test: on the stand-in, or on a real database when there is one. */
export const studioForTests = async (shelf: Records = empty): Promise<StudioTested> =>
  address === undefined ? studioInFolder(shelf) : studioInDatabase(address, shelf);

/** The real store. Each browser is somebody signed in, as with the stand-in, and whatever they made goes at the end. */
export async function studioInDatabase(url: string, shelf: Records = empty): Promise<StudioTested> {
  localDatabaseOrThrow(url);
  const pool = new pg.Pool({ connectionString: url, max: 10 });
  const folder = mkdtempSync(join(tmpdir(), 'hz-studio-'));
  const people = new Map<string, string>();
  const pages: string[] = [];
  const signedIn = async (me: Me): Promise<Me> => {
    if (me.account === null) return me;
    let id = people.get(me.account);
    if (!id) {
      id = randomUUID();
      people.set(me.account, id);
      const mail = `${createHash('sha256').update(id).digest('hex').slice(0, 20)}@studio.test`;
      await pool.query(
        'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
        [id, mail],
      );
    }
    return { ...me, account: id };
  };
  const isMe = (value: unknown): value is Me =>
    typeof value === 'object' && value !== null && 'secret' in value && 'account' in value;
  const real = () => {
    const screens = new Set<string>();
    const store = databaseStore(pool, {
      async seen(_, page, screen) {
        screens.add(`${page} ${screen}`);
        return { screens: [...screens].filter((one) => one.startsWith(page)).length };
      },
    });
    const groups = Object.entries(store).map(([group, calls]) => [
      group,
      Object.fromEntries(
        Object.entries(calls as { [name: string]: (...input: unknown[]) => unknown }).map(
          ([name, call]) => [
            name,
            async (first: unknown, ...rest: unknown[]) => {
              if (group === 'pages' && name === 'start') pages.push((rest[0] as { id: string }).id);
              return call(isMe(first) ? await signedIn(first) : first, ...rest);
            },
          ],
        ),
      ),
    ]);
    return Object.fromEntries(groups) as Store;
  };
  const open = (): Tested => ({
    store: real(),
    files: folderPlace(join(folder, 'files')),
    shelf,
    ...clearing(),
    isStandIn: true,
  });
  return {
    folder,
    set: open(),
    open,
    async away() {
      await pool.query('delete from studio.pages where id = any ($1)', [pages]);
      await pool.query('delete from auth.users where id = any ($1)', [[...people.values()]]);
      await pool.end();
      rmSync(folder, { recursive: true, force: true });
    },
  };
}

/** The builder's server side in a folder of its own, for tests. */
export function studioInFolder(shelf: Records = empty): StudioTested {
  const folder = mkdtempSync(join(tmpdir(), 'hz-studio-'));
  const open = (): Tested => ({
    store: memoryStore(folder),
    files: folderPlace(join(folder, 'files')),
    shelf,
    ...clearing(),
    isStandIn: true,
  });
  return {
    folder,
    set: open(),
    open,
    away: async () => rmSync(folder, { recursive: true, force: true }),
  };
}

const AT = 'http://localhost:3000';
export const asked = (name: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${AT}/api/studio/${name}`, {
    method: 'POST',
    headers: { origin: AT, 'sec-fetch-site': 'same-origin', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

/** One browser with its own cookies, calling the real handler as a page of ours would. `line` is its connection. */
export function browserOn(set: Studio, cookies: Record<string, string> = {}) {
  const jar = new Map(Object.entries(cookies));
  const line = { isUp: true };
  const headers = () => ({
    cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; '),
  });
  const call: Caller = async <N extends CallName>(name: N, input: unknown) => {
    // Through text, as over a real connection.
    const body = JSON.stringify(input);
    if (!line.isUp) return { ok: false, why: 'offline', says: 'No connection.' } as Done<N>;
    const response = await handle(asked(name, body, headers()), name, set);
    const cookie = response.headers.get('set-cookie')?.split(';')[0]?.split('=');
    if (cookie?.[0]) jar.set(cookie[0], cookie[1] ?? '');
    if (!line.isUp) return { ok: false, why: 'offline', says: 'No connection.' } as Done<N>;
    return (await response.json()) as Done<N>;
  };
  return { call, jar, line, headers };
}

/** The answer of a call that has to work. */
export function good<T extends { ok: boolean }>(answer: T): Extract<T, { ok: true }> {
  if (!answer.ok) throw new Error(JSON.stringify(answer));
  return answer as Extract<T, { ok: true }>;
}
