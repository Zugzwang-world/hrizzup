import { readdirSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { beforeEach, describe, expect, it } from 'vitest';

/** The studio's copies for a time without a connection (`public/studio-copy.js`), run with a browser's storage made of maps. */
const SITE = 'https://hrizzup.test';
const code = readFileSync(new URL('../../public/studio-copy.js', import.meta.url), 'utf8');

type Told = (event: Record<string, unknown>) => void;
let stores: Map<string, Map<string, Response>>;
let tell: Record<string, Told>;
let answers: (url: string) => Response;

const at = (one: string | { url: string }) =>
  new URL(typeof one === 'string' ? one : one.url, SITE).href;
const caches = {
  keys: async () => [...stores.keys()],
  delete: async (name: string) => stores.delete(name),
  async open(name: string) {
    const store = stores.get(name) ?? new Map<string, Response>();
    stores.set(name, store);
    return {
      keys: async () => [...store.keys()].map((url) => ({ url })),
      match: async (one: string) => store.get(at(one))?.clone(),
      put: async (one: string, answer: Response) => void store.set(at(one), answer),
      delete: async (one: string | { url: string }) => store.delete(at(one)),
    };
  },
};

/** What comes from our own site. An answer made by hand calls itself something else. */
const ours = (answer: Response): Response =>
  Object.defineProperties(answer, {
    type: { value: 'basic' },
    clone: { value: () => ours(Response.prototype.clone.call(answer)) },
  });

beforeEach(() => {
  stores = new Map();
  tell = {};
  runInNewContext(code, {
    self: {
      addEventListener: (name: string, run: Told) => {
        tell[name] = run;
      },
      location: { origin: SITE },
    },
    ...{ caches, URL, Response },
    fetch: async (request: { url: string }) => ours(answers(request.url)),
  });
});

/** One screen is opened, and everything it does afterwards has been done. */
async function open(path: string): Promise<string> {
  const after: Promise<unknown>[] = [];
  let shown: Promise<Response> | undefined;
  tell.fetch?.({
    request: { url: SITE + path, mode: 'navigate', method: 'GET' },
    respondWith: (answer: Promise<Response>) => {
      shown = answer;
    },
    waitUntil: (work: Promise<unknown>) => after.push(work),
  });
  const words = await (await shown)?.text();
  await Promise.all(after);
  return words ?? '';
}
const html = { headers: { 'content-type': 'text/html; charset=utf-8' } };
const screenOf = (whose: string, says: string) => () =>
  new Response(`<head><meta name="studio-of" content="${whose}"/></head>${says}`, html);
const noConnection = () => {
  throw new TypeError('Failed to fetch');
};

describe('the copies of the studio’s screens', () => {
  it('show the last one without a connection, and never while there is one', async () => {
    answers = screenOf('ann', 'Monday');
    await open('/studio');
    answers = screenOf('ann', 'Tuesday');
    expect(await open('/studio')).toContain('Tuesday');
    answers = noConnection;
    expect(await open('/studio')).toContain('Tuesday');
    expect(await open('/studio/messages')).toContain('No connection');
  });

  it('are gone as soon as somebody else sits at the same browser', async () => {
    answers = screenOf('ann', 'Ann’s letters');
    await open('/studio/messages');
    answers = screenOf('bo', 'Bo’s pages');
    await open('/studio/pages');
    answers = noConnection;
    expect(await open('/studio/messages')).toContain('No connection');
    expect(await open('/studio/pages')).toContain('Bo’s pages');
  });

  it('are never made of a screen that doesn’t say whose it is', async () => {
    answers = () => new Response('Somebody’s page', html);
    await open('/studio');
    await open('/studio/try/radio');
    answers = noConnection;
    expect(await open('/studio')).toContain('No connection');
    expect(await open('/studio/try/radio')).toContain('Somebody’s page');
  });

  it('are the newest sixteen, and the one that knows whose they are stays', async () => {
    answers = screenOf('ann', 'Ann’s');
    for (let n = 0; n < 20; n++) await open(`/studio?page=p_${n}`);
    answers = noConnection;
    expect(await open('/studio?page=p_3')).toContain('No connection');
    expect(await open('/studio?page=p_4')).toContain('Ann’s');
    answers = screenOf('ann', 'Ann’s');
    await open('/studio?page=p_20');
    answers = noConnection;
    expect(await open('/studio?page=p_6')).toContain('Ann’s');
  });
});

describe('every page of the studio', () => {
  it('says whose it is, or is the same for everybody', () => {
    const from = new URL('../../app/studio/', import.meta.url);
    const pages = readdirSync(from, { recursive: true, encoding: 'utf8' }).filter(
      (one) => one.endsWith('page.tsx') && !one.startsWith('try/'),
    );
    expect(pages.length).toBeGreaterThan(5);
    for (const one of pages)
      expect(readFileSync(new URL(one, from), 'utf8'), one).toContain('<Whose />');
  });
});
