import { emptyPage, newId } from '@hrizzup/page';
import sharp from 'sharp';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Unread } from '@/lib/reader/open.ts';
import { serveFile } from './serve-file.ts';
import { browserOn, good, type StudioTested, studioForTests } from './testing.ts';

/** What the studio makes of an address: a card to choose from, and pictures that are files of the page. */
type Place = { type: string; bytes: Uint8Array };
const { web } = vi.hoisted(() => ({ web: new Map<string, Place>() }));
vi.mock('@/lib/reader/open.ts', async (real) => {
  const its = await real<typeof import('@/lib/reader/open.ts')>();
  return {
    ...its,
    async openPublic(url: URL, { takes }: { takes: RegExp }) {
      const found = web.get(url.href);
      if (!found) throw new Unread('away');
      if (!takes.test(found.type)) throw new Unread('not-that');
      return { url, ...found };
    },
  };
});

let studio: StudioTested;
beforeEach(async () => {
  studio = await studioForTests();
  web.clear();
});
afterEach(() => studio.away());
const text = (words: string) => new TextEncoder().encode(words);
const picture = async (width: number) => ({
  type: 'image/jpeg',
  bytes: await sharp({ create: { width, height: width, channels: 3, background: '#b03020' } })
    .jpeg()
    .toBuffer(),
});
async function begun() {
  const browser = browserOn(studio.set, { hz_account: 'ada' });
  const { id } = good(await browser.call('page.start', { page: emptyPage('person', 'Ada') }));
  return { ...browser, id };
}

it('answers a card, with pictures that are files of the page already and may stand on it', async () => {
  web.set('https://mybakery.example/', {
    type: 'text/html',
    bytes: text(`<title>Rye</title><meta property="og:image" content="/large.jpg">
      <meta property="og:image" content="/sign.jpg"><meta property="og:image" content="/gone.jpg">`),
  });
  web.set('https://mybakery.example/large.jpg', await picture(900));
  web.set('https://mybakery.example/sign.jpg', await picture(64));
  const { call, id } = await begun();
  const read = good(await call('read.link', { id, to: 'mybakery.example' }));
  expect(read).toMatchObject({ sort: 'words', title: 'Rye', to: 'https://mybakery.example/' });
  expect(read.pictures).toHaveLength(1);
  const [one] = read.pictures;
  expect(one).toMatchObject({ sort: 'picture', wide: 900, tall: 900 });
  expect(one?.url).toMatch(/^\/files\/f_/);
  const [, , file = '', size = ''] = one?.url.split('/') ?? [];
  expect((await serveFile([file, size], { range: null }, studio.set.files.objects)).status).toBe(
    200,
  );
  const ground = { sort: 'photo', file: one?.id };
  const step = {
    ref: newId('step'),
    says: 'Its photo',
    ops: [{ do: 'set', at: 'look/ground', to: ground }],
  };
  expect(good(await call('steps.add', { id, base: 0, steps: [step] }))).toMatchObject({ rev: 1 });
  expect(Object.keys(good(await call('page.get', { id })).files)).toEqual([one?.id]);
});

it('says in plain words what is wrong, and nothing of what the place said', async () => {
  const { call, id } = await begun();
  const says = async (to: string) => {
    const answer = await call('read.link', { id, to });
    return answer.ok ? null : [answer.why, answer.says];
  };
  expect(await says('hello')).toEqual(['shape', expect.stringContaining('mybakery.com')]);
  expect(await says('https://10.0.0.1/')).toEqual(['shape', expect.any(String)]);
  expect(await says('nobody.example')).toEqual([
    'gone',
    expect.stringContaining('Nothing answers'),
  ]);
  expect(await says('instagram.com/ada')).toEqual(['locked', expect.stringContaining('Instagram')]);
});

it('is only for whoever holds the page', async () => {
  web.set('https://mybakery.example/', { type: 'text/html', bytes: text('<title>Rye</title>') });
  const { id } = await begun();
  const other = browserOn(studio.set, { hz_account: 'eve' });
  for (const what of ['read.link', 'read.text'] as const)
    expect(await other.call(what, { id, to: 'mybakery.example' })).toMatchObject({
      ok: false,
      why: 'not-yours',
    });
});

it('says what to do with a picture it can’t take over, instead of giving a card without one', async () => {
  web.set('https://mybakery.example/sign.jpg', await picture(64));
  const { call, id } = await begun();
  const answer = await call('read.link', { id, to: 'https://mybakery.example/sign.jpg' });
  expect(answer).toMatchObject({ ok: false, why: 'locked' });
});
