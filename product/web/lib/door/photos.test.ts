import { newId } from '@hrizzup/page';
import { shelf } from '@hrizzup/shelf/all';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { good, type StudioTested, studioForTests } from '../studio/testing.ts';
import { withClaude } from './testing.ts';

/** Their photos, as a person's AI gets to see them: which stands where in words, and the photos themselves as a picture. */
let studio: StudioTested;
beforeEach(async () => {
  studio = await studioForTests(shelf);
  vi.spyOn(console, 'info').mockImplementation(() => undefined);
});
afterEach(async () => {
  vi.restoreAllMocks();
  await studio.away();
});

const RED = [200, 30, 30] as const;
const BLUE = [30, 30, 200] as const;
const plain = ([r, g, b]: readonly [number, number, number], width = 80, height = 60) =>
  sharp({ create: { width, height, channels: 3, background: { r, g, b } } })
    .png()
    .toBuffer();
async function withPhotos(colours: readonly (readonly [number, number, number])[]) {
  const all = await withClaude(studio);
  const ids: string[] = [];
  for (const colour of colours) {
    const file = newId('file');
    const bytes = await plain(colour);
    const facts = { file, sort: 'picture' as const, type: 'image/png' };
    good(await all.call('files.send', { id: all.id, ...facts, bytes: bytes.byteLength }));
    await studio.set.files.inbox.take?.(file, bytes);
    good(await all.call('files.done', { id: all.id, file }));
    ids.push(file);
  }
  const look = async (at: string) => {
    const { content } = await all.app.client.callTool({
      name: 'look',
      arguments: { code: all.code, at },
    });
    const [words, picture] = content as { text?: string; data?: string; mimeType?: string }[];
    return { text: words?.text ?? '', picture };
  };
  return { ...all, ids: ids as [string, ...string[]], look };
}
/** The colour in the middle of the photo in this column and row. */
async function at(picture: { data?: string } | undefined, column: number, row: number) {
  const { data, info } = await sharp(Buffer.from(picture?.data ?? '', 'base64'))
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [x, y] = [12 + column * 312 + 150, 12 + row * 272 + 130];
  const from = (y * info.width + x) * info.channels;
  const [red = 0, , blue = 0] = data.subarray(from, from + 3);
  return red > blue + 100 ? 'red' : blue > red + 100 ? 'blue' : 'neither';
}
describe('their photos', () => {
  it('come on one sheet in the order they are named, one that can’t be read as a gap', async () => {
    const colours = [RED, BLUE, RED, RED, BLUE];
    const { ids, look, hand } = await withPhotos(colours);
    const [first, second] = ids;
    const sheet = ids.map((id, i) => ({ id, is: colours[i] === RED ? 'red' : 'blue' }));
    sheet.sort((a, b) => (a.id < b.id ? -1 : 1));
    const one = { id: 't_photo000', band: 'b_top00000', is: 'own/picture', ver: 1, look: {} };
    await hand([
      { do: 'add', in: 'things', one: { ...one, fill: { picture: first } }, after: null },
    ]);
    const { text, picture } = await look('photos');
    expect(picture?.mimeType).toBe('image/jpeg');
    expect(text).toContain('row by row, 4 in a row, in this order');
    expect(text.match(/f_[A-Za-z0-9]{16}/g)).toEqual(sheet.map((one) => one.id));
    expect(text).toMatch(new RegExp(`${second} picture · 80×60 .* · nowhere on the page yet`));
    expect(text).toMatch(new RegExp(`${first} .* · in t_photo000`));
    for (const [i, { is }] of sheet.entries())
      expect(await at(picture, i % 4, Math.floor(i / 4))).toBe(is);

    // Broken, or gone: the others stay where they are, and it is named.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { objects } = studio.set.files;
    const open = objects.open.bind(objects);
    const [gap, next] = [sheet[0]?.id ?? '', sheet[1]?.is];
    for (const body of [new Uint8Array(0), new Uint8Array(900).fill(7), null]) {
      const spy = vi.spyOn(objects, 'open').mockImplementation(async (key, range) => {
        const read = await open(key, range);
        if (!read || !key.includes(gap)) return read;
        await read.body?.cancel();
        return body && ({ ...read, body: new Response(body).body } as typeof read);
      });
      const some = await look('photos');
      spy.mockRestore();
      expect(some.text).toContain(`can't be read right now: ${gap}.`);
      expect(await at(some.picture, 0, 0)).toBe('neither');
      expect(await at(some.picture, 1, 0)).toBe(next);
    }

    const alone = await look(first);
    const { width, height } = await sharp(
      Buffer.from(alone.picture?.data ?? '', 'base64'),
    ).metadata();
    expect([width, height]).toEqual([80, 60]);
    expect(alone.text).toContain('in t_photo000');
    // The page's own words say which thing shows it, and never bring a picture nobody asked for.
    const whole = await look('');
    expect(whole.text).toContain(`t_photo000 Picture · shows ${first} · nobody has said`);
    expect(whole.picture).toBeUndefined();
  }, 30_000);

  it('are told in words when there are none, or none can be read now', async () => {
    const none = await withPhotos([]);
    expect((await none.look('photos')).text).toContain('They have put no photos here yet');
    const { look, ids } = await withPhotos([RED]);
    expect((await look('photos 2')).text).toContain('There are no more');
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(studio.set.files.objects, 'open').mockRejectedValue(new Error('away'));
    for (const at of ['photos', ids[0]]) {
      const { text, picture } = await look(at);
      expect(picture).toBeUndefined();
      expect(text).toContain('No picture right now');
      expect(text).toContain(ids[0]);
    }
  }, 30_000);
});
