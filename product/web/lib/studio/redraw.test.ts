import { emptyPage, type Page } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import { describe, expect, it, vi } from 'vitest';
import { drawAnew } from './redraw.ts';
import type { Standing, Store } from './store.ts';

const HOST = 'hrizzup-abc.vercel.app';
const env = { VERCEL: '1', VERCEL_ENV: 'preview', VERCEL_URL: HOST };
const room = (id: string, word: string, name: string) => ({ id, word, name });
const page: Page = {
  ...emptyPage('person', 'Mali'),
  rooms: [room('r_songs000', 'songs', 'Songs'), room('r_hidden00', 'secret', 'Secret')],
  bands: ['r_songs000', 'r_hidden00'].map((at, i) => ({
    id: `b_${i}0000000`,
    room: at,
    way: 'one',
  })),
  things: [0, 1].map((i) => ({
    id: `t_${i}0000000`,
    band: `b_${i}0000000`,
    is: 'own/words',
    ver: 1,
    look: {},
    fill: { text: 'Hello' },
  })),
};

/** A site that remembers what was asked of it. */
function site({ status = 200, cache = 'REVALIDATED' as string | null } = {}) {
  const asked: { url: string; cookie: string | null }[] = [];
  const ask = vi.fn(async (url: string, init: RequestInit) => {
    asked.push({ url, cookie: new Headers(init.headers).get('cookie') });
    return new Response('', { status, headers: cache ? { 'x-vercel-cache': cache } : {} });
  });
  const link = { show: [], hide: ['r_hidden00'], news: true };
  const at = async (name: string): Promise<Standing | { other: never }> =>
    name === 'mali'
      ? ({ page, files: {}, link } as unknown as Standing)
      : ({ other: { found: false, reason: 'unpublished' } } as never);
  const from = { store: { live: { at } } as unknown as Store, shelf };
  const headers = new Headers({
    host: HOST,
    cookie: 'sb-token=mine; _vercel_jwt=pass; hz_draft=x',
  });
  return { asked, ask, from, headers };
}

describe('drawing a page anew', () => {
  it('asks for every address it has and had, hidden rooms too, with the text beside each', async () => {
    const { asked, ask, from, headers } = site();
    await drawAnew(from, headers, ['/mali', '/mali/gone'], ['mali'], { env, ask });
    const paths = asked
      .map(({ url }) => new URL(url))
      .map(({ origin, pathname }) => {
        expect(origin).toBe(`https://${HOST}`);
        return pathname;
      });
    for (const path of ['/mali', '/mali/gone', '/mali/songs', '/mali/secret']) {
      expect(paths).toContain(path);
      expect(paths).toContain(`${path}.md`);
    }
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('asks for what stood there when nothing does any more, so its copy goes too', async () => {
    const { asked, ask, from, headers } = site({ status: 404 });
    await drawAnew(from, headers, ['/taken/songs'], ['taken'], { env, ask });
    expect(asked.map(({ url }) => new URL(url).pathname).sort()).toEqual([
      '/taken',
      '/taken.md',
      '/taken/songs',
      '/taken/songs.md',
    ]);
  });

  it("carries Vercel's cookie and no other", async () => {
    const { asked, ask, from, headers } = site();
    await drawAnew(from, headers, [], ['mali'], { env, ask });
    expect(new Set(asked.map(({ cookie }) => cookie))).toEqual(new Set(['_vercel_jwt=pass']));
  });

  it('asks no address but ours, whatever the request says, and then without the cookie', async () => {
    const { asked, ask, from, headers } = site();
    headers.set('host', 'evil.example');
    await drawAnew(from, headers, [], ['mali'], { env, ask });
    expect(new Set(asked.map(({ url }) => new URL(url).host))).toEqual(new Set([HOST]));
    expect(new Set(asked.map(({ cookie }) => cookie))).toEqual(new Set([null]));
  });

  it('never throws, and says how many it could not draw, without a name', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { ask, from, headers } = site({ status: 429, cache: null });
    await drawAnew(from, headers, [], ['taken'], { env, ask });
    await drawAnew(from, headers, [], ['taken'], { env, ask: () => Promise.reject(new Error()) });
    const broken = { ...from, store: { live: { at: () => Promise.reject(new Error()) } } };
    await drawAnew(broken as unknown as typeof from, headers, [], ['taken'], { env, ask });
    expect(said.mock.calls.flat()).toEqual([
      'studio: 2 of 2 copies not drawn anew',
      'studio: 2 of 2 copies not drawn anew',
      'studio: a page was not drawn anew',
    ]);
    said.mockRestore();
  });

  it('does nothing off Vercel', async () => {
    const { ask, from, headers } = site();
    await drawAnew(from, headers, ['/mali'], ['mali'], { env: {}, ask });
    expect(ask).not.toHaveBeenCalled();
  });
});
