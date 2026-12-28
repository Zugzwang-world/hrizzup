import type { FileFacts } from '@hrizzup/page';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { hexOf, labOf, strongest } from './colours.ts';
import { look, type Opened, pieceOf, realOf, serve } from './files.ts';
import { studioInFolder } from './testing.ts';

let studio: ReturnType<typeof studioInFolder>;
beforeAll(() => {
  studio = studioInFolder();
});
afterAll(() => studio.away());

const text = (value: string) => new TextEncoder().encode(value);
const plain = (width: number, height: number, background: string) =>
  sharp({ create: { width, height, channels: 3, background } });

async function looked(id: string, sort: FileFacts['sort'], bytes: Uint8Array) {
  await studio.set.files.take(id, bytes);
  return look(studio.set.files, id, sort);
}
const opened = async (id: string, name: string) =>
  (await studio.set.files.open(id, name)) as Opened;
const all = async (file: Opened) =>
  new Uint8Array(await new Response(file.read(0, file.bytes - 1)).arrayBuffer());

describe('look', () => {
  it('makes three widths of a large picture, upright, without what the camera wrote', async () => {
    const bytes = await plain(3600, 2400, '#b03020')
      .withExif({ IFD0: { Copyright: 'Somebody', Orientation: '6' } })
      .jpeg()
      .toBuffer();
    const turned = await sharp(bytes).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const facts = await looked('f_large', 'picture', turned);
    expect([facts.wide, facts.tall]).toEqual([2000, 3000]);
    expect(facts.sizes).toEqual([
      [320, '/files/f_large/320'],
      [1080, '/files/f_large/1080'],
      [2000, '/files/f_large/2000'],
    ]);
    expect(facts.url).toBe('/files/f_large/2000');
    expect(facts.small).toMatch(/^data:image\/webp;base64,/);
    expect(facts.colours).toHaveLength(5);
    const made = await sharp(await all(await opened('f_large', '320'))).metadata();
    expect([made.format, made.width, made.height, made.exif]).toEqual([
      'webp',
      320,
      480,
      undefined,
    ]);
    // What the browser sent is gone, and was never served.
    expect(await studio.set.files.taken('f_large')).toBeNull();
    expect(await studio.set.files.open('f_large', 'taken')).toBeNull();
  });

  it('leaves a small picture its size, and a cut-out its holes', async () => {
    const bytes = await sharp({
      create: { width: 200, height: 100, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .png()
      .toBuffer();
    const facts = await looked('f_small', 'cut', bytes);
    expect(facts.sizes).toEqual([[200, '/files/f_small/320']]);
    expect((await sharp(await all(await opened('f_small', '320'))).metadata()).hasAlpha).toBe(true);
  });

  it('keeps a sound and a 3D file as they are', async () => {
    const wave = new Uint8Array([...text('RIFF'), 1, 1, 1, 1, ...text('WAVE'), 7, 8, 9]);
    const sound = await looked('f_sound', 'sound', wave);
    expect(sound).toEqual({ id: 'f_sound', sort: 'sound', bytes: 15, url: '/files/f_sound/sound' });
    expect((await opened('f_sound', 'sound')).type).toBe('audio/wav');
    expect(await all(await opened('f_sound', 'sound'))).toEqual(wave);
    await looked('f_model', 'model', text('glTF and more'));
    expect((await opened('f_model', 'model')).type).toBe('model/gltf-binary');
  });

  it('believes the bytes and never the name', async () => {
    const page = text('<!doctype html><script>alert(1)</script>');
    const drawing = text('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>');
    const wrong = "We can't read this file. Try a photo, a sound or a 3D file (.glb).";
    for (const sort of ['picture', 'cut', 'ink', 'sound', 'model'] as const) {
      await expect(looked('f_page', sort, page)).rejects.toThrow(wrong);
      await expect(looked('f_draw', sort, drawing)).rejects.toThrow(wrong);
    }
    const photo = await plain(10, 10, '#fff').png().toBuffer();
    await expect(looked('f_photo', 'sound', photo)).rejects.toThrow(wrong);
    await expect(looked('f_cutoff', 'picture', photo.subarray(0, 40))).rejects.toThrow(wrong);
    await expect(look(studio.set.files, 'f_never', 'picture')).rejects.toThrow("didn't arrive");
    expect(realOf(new Uint8Array())).toBeNull();
  });

  it('never leaves its folder', async () => {
    for (const id of ['..', '../pages', 'a/b', '']) {
      expect(await studio.set.files.open(id, '320')).toBeNull();
      expect(await studio.set.files.open('f_small', id)).toBeNull();
      await expect(studio.set.files.take(id, text('x'))).rejects.toThrow('Not a file name');
    }
  });
});

describe('serve', () => {
  const file: Opened = {
    type: 'audio/mpeg',
    bytes: 10,
    read: (from, to) =>
      new Response('0123456789'.slice(from, to + 1)).body as ReadableStream<Uint8Array>,
  };

  it('answers whole, in pieces, or that there is nothing there', async () => {
    const whole = serve(file, null);
    expect([whole.status, await whole.text()]).toEqual([200, '0123456789']);
    expect(whole.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(whole.headers.get('access-control-allow-origin')).toBe('*');
    expect(whole.headers.get('x-content-type-options')).toBe('nosniff');
    expect(whole.headers.get('content-security-policy')).toBe("default-src 'none'; sandbox");
    const piece = serve(file, 'bytes=2-4');
    expect([piece.status, await piece.text()]).toEqual([206, '234']);
    expect(piece.headers.get('content-range')).toBe('bytes 2-4/10');
    expect(piece.headers.get('content-length')).toBe('3');
    const outside = serve(file, 'bytes=10-');
    expect([outside.status, outside.headers.get('content-range')]).toEqual([416, 'bytes */10']);
    expect(await serve(file, null, false).text()).toBe('');
  });

  it('reads what was asked for as the standard does', () => {
    expect(pieceOf('bytes=0-1', 10)).toEqual([0, 1]);
    expect(pieceOf('bytes=5-', 10)).toEqual([5, 9]);
    expect(pieceOf('bytes=-3', 10)).toEqual([7, 9]);
    expect(pieceOf('bytes=-30', 10)).toEqual([0, 9]);
    expect(pieceOf('bytes=8-99', 10)).toEqual([8, 9]);
    expect(pieceOf('bytes=-0', 10)).toBe('outside');
    for (const odd of ['bytes=-', 'bytes=4-2', 'bytes=0-1,3-4', 'lines=0-1', '']) {
      expect(pieceOf(odd, 10), odd).toBeNull();
    }
  });
});

describe('strongest', () => {
  const pixels = (...colours: [string, number][]) =>
    new Uint8Array(
      colours.flatMap(([colour, count]) =>
        Array.from({ length: count }, () => [
          ...[1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16)),
          255,
        ]).flat(),
      ),
    );

  it('always names five, what covers most first and the greys last', () => {
    const found = strongest(pixels(['#f0f0f0', 500], ['#c02020', 300], ['#2040a0', 200]));
    expect(found).toHaveLength(5);
    expect(found.slice(0, 2)).toEqual(['#c02020', '#2040a0']);
    expect(found).toContain('#f0f0f0');
  });

  it('sees grey in a picture with nothing on it', () => {
    expect(new Set(strongest(new Uint8Array(400)))).toEqual(new Set(['#808080']));
  });

  it('comes back from its own measure', () => {
    for (const colour of ['#000000', '#ffffff', '#c02020', '#20c0a0']) {
      const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) =>
        Number.parseInt(colour.slice(at, at + 2), 16),
      );
      expect(hexOf(labOf(r, g, b))).toBe(colour);
    }
  });
});
