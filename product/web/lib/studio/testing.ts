import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Records } from '@hrizzup/page';
import { shelf as empty } from '@hrizzup/shelf/all';
import type { Caller, Done } from './call.ts';
import type { CallName } from './calls/index.ts';
import { filesIn } from './files.ts';
import { handle } from './handle.ts';
import type { Studio } from './server.ts';
import { memoryStore } from './store-memory.ts';

/** The builder's server side in a folder of its own, for tests. */
export function studioInFolder(shelf: Records = empty) {
  const folder = mkdtempSync(join(tmpdir(), 'hz-studio-'));
  const open = (): Studio => ({
    store: memoryStore(folder),
    files: filesIn(join(folder, 'files')),
    shelf,
    isStandIn: true,
  });
  return {
    folder,
    set: open(),
    open,
    away: () => rmSync(folder, { recursive: true, force: true }),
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
