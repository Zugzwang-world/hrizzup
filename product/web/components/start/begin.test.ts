import { firstPages } from '@hrizzup/first';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserOn, good, studioInFolder } from '@/lib/studio/testing.ts';
import { allWays } from './all.ts';
import { PHOTO as HERE, run } from './answers.ts';
import { begin, setAside } from './begin.ts';
import type { Given, Way } from './way.ts';

const PHOTO =
  'data:image/webp;base64,UklGRjYAAABXRUJQVlA4ICoAAACQAQCdASoIAAYAAoBCJaACdLoAA5gA/uC5f+A3XxbeN/8zR+k30m7mAAA=';
const [plain] = allWays as [Way];

/** What somebody told us who gave a name and a photo, and the page they chose. */
async function chosen() {
  const givens: { [ask: string]: Given } = {};
  for (const { id, as, fills } of plain.asks) {
    if (fills === 'name') givens[id] = { typed: 'Mira' };
    if (fills === 'kind') givens[id] = { picked: ['person'] };
    if (id === 'thing') givens[id] = { picked: ['photo'] };
    if (as === 'photo') givens[id] = { photo: { url: PHOTO, wide: 8, tall: 6, bytes: 90 } };
  }
  const { answers, files } = run(plain, givens);
  const [page] = await firstPages({ told: {}, ...answers }, files, 0);
  if (!page || setAside(page, files).places.length === 0) throw new Error('no photo on the page');
  return { answers, files, page };
}

/** The builder's server side, and the browser's `fetch` with the way a file takes. */
function site() {
  const studio = studioInFolder();
  const { call, line } = browserOn(studio.set);
  const way = Object.assign(line, { sends: true });
  const real = globalThis.fetch;
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url.startsWith('data:')) return real(url);
    if (!way.sends) throw new TypeError('no connection');
    const bytes = new Uint8Array(await new Response(init?.body).arrayBuffer());
    await studio.set.files.inbox.take?.(url.split('/').at(-1) ?? '', bytes);
    return new Response(null, { status: 200 });
  });
  return { call, line: way, away: studio.away };
}

afterEach(() => vi.unstubAllGlobals());

describe('beginning with the page somebody chose', () => {
  it('keeps it as a draft of their own, with their photo in its place', async () => {
    const { answers, files, page } = await chosen();
    const { call, away } = site();
    const { to, again } = await begin(page, answers, files, call);
    expect(again).toBeUndefined();
    const id = new URLSearchParams(to.split('?')[1]).get('page') ?? '';
    const kept = good(await call('page.get', { id }));
    const [file] = Object.values(kept.files);
    expect(kept.page.name).toBe('Mira');
    expect(file).toMatchObject({ sort: 'picture', wide: 8, tall: 6 });
    // The same page to the letter, but for the photo's new name.
    expect(JSON.stringify(kept.page)).toBe(
      JSON.stringify(kept.page).replaceAll(HERE, file?.id ?? ''),
    );
    for (const { at } of setAside(page, files).places) {
      const [, thing] = at.split('/');
      const made = kept.page.things.find((one) => one.id === thing);
      expect(JSON.stringify(made)).toContain(file?.id);
    }
    away();
  });

  it('keeps the page also when the photo doesn’t come through, and can send it once more', async () => {
    const { answers, files, page } = await chosen();
    const { call, line, away } = site();
    line.sends = false;
    const { to, again } = await begin(page, answers, files, call);
    const id = to.split('=')[1] ?? '';
    const kept = good(await call('page.get', { id }));
    expect(kept.page.things).toHaveLength(page.things.length);
    expect(JSON.stringify(kept.page)).not.toContain('f_photo');

    // Still none: it says so again. Then it arrives, on the same page.
    const second = await again?.();
    expect(second?.again).toBeDefined();
    line.sends = true;
    expect(await second?.again?.()).toEqual({ to });
    const [file] = Object.values(good(await call('page.get', { id })).files);
    expect(JSON.stringify(good(await call('page.get', { id })).page)).toContain(file?.id);
    expect(good(await call('page.mine', {})).pages).toHaveLength(1);
    away();
  });

  it('says so when nothing could be kept', async () => {
    const { answers, files, page } = await chosen();
    const { call, line, away } = site();
    line.isUp = false;
    await expect(begin(page, answers, files, call)).rejects.toThrow('No connection');
    away();
  });
});

describe('photos that only lie on this device', () => {
  it('are taken off the page, each with its way back, in lists too', () => {
    const photo = { id: 'f_photo', sort: 'picture', url: PHOTO, bytes: 1 } as const;
    const one = { id: 'i_1', picture: 'f_photo' };
    const page = {
      name: 'f_photo is my name',
      things: [{ id: 't_1', fill: { picture: 'f_photo', pictures: [one] } }],
    } as never;
    const { page: bare, places } = setAside(page, { f_photo: photo });
    expect(places.map(({ at }) => at)).toEqual([
      'things/t_1/fill/picture',
      'things/t_1/fill/pictures/i_1/picture',
    ]);
    // One photo in two places travels once.
    expect(new Set(places.map(({ file }) => file)).size).toBe(1);
    expect(JSON.stringify(bare)).not.toContain('"f_photo"');
    expect((bare as unknown as { name: string }).name).toBe('f_photo is my name');
  });
});
