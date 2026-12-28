import type { FileFacts } from '@hrizzup/page';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Storage, StorageChanged, StorageUnavailable } from '@/lib/social/media/storage.ts';
import { hexOf, labOf, strongest } from './colours.ts';
import { bucketPlace, FILE_BYTES, filesPlace, look, realOf } from './files.ts';
import type { Objects } from './objects.ts';
import { serveFile } from './serve-file.ts';
import { studioInFolder } from './testing.ts';

let studio: ReturnType<typeof studioInFolder>;
beforeAll(() => {
  studio = studioInFolder();
});
afterAll(() => studio.away());

const text = (value: string) => new TextEncoder().encode(value);
const plain = (width: number, height: number, background: string) =>
  sharp({ create: { width, height, channels: 3, background } });
const idOf = (word: string) => `f_${word.padEnd(16, '0')}`;

async function looked(id: string, sort: FileFacts['sort'], bytes: Uint8Array) {
  await studio.set.files.inbox.take?.(id, bytes);
  return look(studio.set.files, id, sort);
}
const served = (id: string, size: string, range?: string) =>
  serveFile([id, size], { range: range ?? null }, studio.set.files.objects);
/** Without the part each look adds to its names. */
const bare = (value: unknown) => JSON.parse(JSON.stringify(value).replace(/-[0-9a-f]{8}"/g, '"'));
const sizeOf = (facts: FileFacts, at = -1) =>
  (facts.sizes?.at(at)?.[1] ?? facts.url).split('/').at(-1) ?? '';
const bytesOf = async (answer: Response) => new Uint8Array(await answer.arrayBuffer());

describe('look', () => {
  it('makes the widths a phone takes and one large one, upright, without what the camera wrote', async () => {
    const bytes = await plain(3600, 2400, '#b03020')
      .withExif({ IFD0: { Copyright: 'Somebody', Orientation: '6' } })
      .jpeg()
      .toBuffer();
    const turned = await sharp(bytes).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const id = idOf('large');
    const { facts, objects } = await looked(id, 'picture', turned);
    expect([facts.wide, facts.tall]).toEqual([2000, 3000]);
    expect(bare(facts.sizes)).toEqual([
      [400, `/files/${id}/400`],
      [760, `/files/${id}/760`],
      [1200, `/files/${id}/1200`],
      [2000, `/files/${id}/2000`],
    ]);
    expect(bare(objects)).toEqual(
      ['400', '760', '1200', '2000'].map((size) => `studio/${id}/${size}`),
    );
    expect(facts.url).toBe(facts.sizes?.at(-1)?.[1]);
    expect(facts.small).toMatch(/^data:image\/webp;base64,/);
    expect(facts.colours).toHaveLength(5);
    let all = 0;
    for (const [width, url] of facts.sizes ?? []) {
      const answer = await served(id, url.split('/').at(-1) ?? '');
      const made = await bytesOf(answer);
      all += made.byteLength;
      const read = await sharp(made).metadata();
      expect([read.width, read.height, read.exif]).toEqual([width, width * 1.5, undefined]);
      expect(answer.headers.get('content-type')).toBe(width < 2000 ? 'image/avif' : 'image/webp');
    }
    expect(facts.bytes).toBe(all);
  });

  it('leaves a small picture its size, and a cut-out its holes', async () => {
    const bytes = await sharp({
      create: { width: 500, height: 100, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .png()
      .toBuffer();
    const id = idOf('small');
    const { facts } = await looked(id, 'cut', bytes);
    expect(bare(facts.sizes)).toEqual([
      [400, `/files/${id}/400`],
      [500, `/files/${id}/2000`],
    ]);
    for (const at of [0, 1]) {
      const read = await sharp(await bytesOf(await served(id, sizeOf(facts, at)))).metadata();
      expect(read.hasAlpha).toBe(true);
    }
  });

  it('keeps a sound and a 3D file as they are', async () => {
    const wave = new Uint8Array([...text('RIFF'), 1, 1, 1, 1, ...text('WAVE'), 7, 8, 9]);
    const id = idOf('sound');
    const url = `/files/${id}/sound`;
    const sound = await looked(id, 'sound', wave);
    expect(bare(sound)).toEqual({
      facts: { id, sort: 'sound', bytes: 15, url },
      objects: [`studio/${id}/sound`],
    });
    const answer = await served(id, sizeOf(sound.facts));
    expect(answer.headers.get('content-type')).toBe('audio/wav');
    expect(await bytesOf(answer)).toEqual(wave);
    const { facts } = await looked(idOf('model'), 'model', text('glTF and more'));
    const model = await served(idOf('model'), sizeOf(facts));
    expect(model.headers.get('content-type')).toBe('model/gltf-binary');
  });

  it('believes the bytes and never the name', async () => {
    const page = text('<!doctype html><script>alert(1)</script>');
    const drawing = text('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>');
    const wrong = "We can't read this file. Try a photo, a sound or a 3D file (.glb).";
    const id = idOf('wrong');
    for (const sort of ['picture', 'cut', 'ink', 'sound', 'model'] as const) {
      await expect(looked(id, sort, page)).rejects.toThrow(wrong);
      await expect(looked(id, sort, drawing)).rejects.toThrow(wrong);
    }
    const photo = await plain(10, 10, '#fff').png().toBuffer();
    await expect(looked(id, 'sound', photo)).rejects.toThrow(wrong);
    await expect(looked(id, 'model', photo)).rejects.toThrow(wrong);
    await expect(looked(id, 'picture', photo.subarray(0, 40))).rejects.toThrow(wrong);
    const apple = new Uint8Array([0, 0, 0, 24, ...text('ftypheic'), 0, 0, 0, 0]);
    await expect(looked(id, 'picture', apple)).rejects.toThrow('export it as JPEG');
    await expect(look(studio.set.files, idOf('never'), 'picture')).rejects.toThrow("didn't arrive");
    expect(await studio.set.files.objects.list(`studio/${id}/`)).toEqual(new Map());
    expect(realOf(new Uint8Array())).toBeNull();
  });

  it('keeps all of a picture or none of it', async () => {
    const id = idOf('half');
    const bytes = await plain(900, 600, '#2040a0').png().toBuffer();
    const { inbox, objects } = studio.set.files;
    await inbox.take?.(id, bytes);
    const put: Objects['put'] = (key, ...rest) =>
      key.includes('/760') ? Promise.reject(new Error('full')) : objects.put(key, ...rest);
    await expect(look({ inbox, objects: { ...objects, put } }, id, 'picture')).rejects.toThrow(
      'full',
    );
    expect(await objects.list(`studio/${id}/`)).toEqual(new Map());
  });

  it('never leaves its folder', async () => {
    const { inbox } = studio.set.files;
    for (const id of ['..', '../pages', 'a/b', '', 'f_short', 'f_0000000000000000/..']) {
      expect(() => inbox.take?.(id, text('x'))).toThrow('Not a file id');
      expect((await served(id, '400')).status).toBe(404);
      expect((await served(idOf('small'), id)).status).toBe(404);
    }
  });
});

describe('serveFile', () => {
  const id = idOf('song');
  it('answers whole, in pieces, or that there is nothing there', async () => {
    await studio.set.files.objects.put(`studio/${id}/sound`, text('0123456789'), 'audio/mpeg');
    const whole = await served(id, 'sound');
    expect([whole.status, await whole.text()]).toEqual([200, '0123456789']);
    expect(whole.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
    expect(whole.headers.get('access-control-allow-origin')).toBe('*');
    expect(whole.headers.get('content-security-policy')).toBe("default-src 'none'; sandbox");
    const piece = await served(id, 'sound', 'bytes=2-4');
    expect([piece.status, await piece.text()]).toEqual([206, '234']);
    expect(piece.headers.get('content-range')).toBe('bytes 2-4/10');
    expect((await served(id, 'sound', 'bytes=10-')).status).toBe(416);
    const head = await serveFile([id, 'sound'], { withBody: false }, studio.set.files.objects);
    expect([head.status, await head.text()]).toEqual([200, '']);
    expect((await served(id, 'nothing')).status).toBe(404);
    expect((await serveFile([id, 'sound'], {}, null)).status).toBe(404);
  });

  it('serves nothing a browser could run, and says when nobody can answer', async () => {
    const put = (type: string) => studio.set.files.objects.put(`studio/${id}/odd`, text('x'), type);
    for (const type of ['text/html', 'image/svg+xml', 'application/octet-stream']) {
      await put(type);
      expect((await served(id, 'odd')).status, type).toBe(404);
    }
    const down = { open: () => Promise.reject(new StorageUnavailable('no')) } as unknown as Objects;
    expect((await serveFile([id, 'sound'], {}, down)).status).toBe(503);
  });

  it('knows a photograph of a thing and a long text by their names', async () => {
    const { objects } = studio.set.files;
    const name = 'ab'.repeat(16);
    await objects.put(`studio/still/${name}.webp`, text('still'), 'image/webp');
    const still = await served('still', `${name}.webp`);
    expect([still.status, await still.text()]).toEqual([200, 'still']);
    expect(still.headers.get('vercel-cache-tag')).toBe(`studio:still:${name}`);
    for (const odd of [name, 'x.webp', `../${name}.webp`]) {
      expect((await served('still', odd)).status, odd).toBe(404);
    }
    const doc = 'd_0000000000000000';
    await objects.put(`studio/${doc}/doc`, text('{}'), 'application/json');
    const read = await served(doc, 'doc');
    expect([read.status, await read.text()]).toEqual([200, '{}']);
    expect(read.headers.get('vercel-cache-tag')).toBe(`studio:file:${doc}`);
  });
});

describe('the bucket', () => {
  const id = idOf('bucket');
  const bucket = (over: Partial<Storage>) => bucketPlace(over as Storage).inbox;

  it('has the bytes put where nobody reads them, signed for exactly this file', async () => {
    const asked: unknown[] = [];
    const inbox = bucket({
      presignPut: async (input) => {
        asked.push(input);
        return {
          url: 'https://bucket/x',
          headers: { 'Content-Type': 'a/b', 'Content-Length': '7' },
        };
      },
    });
    expect(await inbox.address(id, 'a/b', 7)).toEqual({
      url: 'https://bucket/x',
      headers: { 'Content-Type': 'a/b' },
    });
    expect(asked).toEqual([{ key: `studio/${id}`, contentType: 'a/b', bytes: 7, seconds: 600 }]);
  });

  it('takes only the version it looked at, and none over the limit', async () => {
    const head = async () => ({ size: 3, etag: 'one', contentType: 'a/b' });
    const read: Storage['read'] = async (key, { ifMatch, maxBytes }) =>
      text(`${key} ${ifMatch} ${maxBytes}`);
    const taken = await bucket({ head, read }).taken(id);
    expect(new TextDecoder().decode(taken ?? undefined)).toBe(`studio/${id} one ${FILE_BYTES}`);
    expect(await bucket({ head: async () => null }).taken(id)).toBeNull();
    const late = async () => Promise.reject(new StorageChanged('other'));
    expect(await bucket({ head, read: late }).taken(id)).toBeNull();
    const big = async () => ({ size: FILE_BYTES + 1, etag: 'one', contentType: 'a/b' });
    await expect(bucket({ head: big, read }).taken(id)).rejects.toThrow('20 MB');
  });

  it('is there where the keys are, and a folder only in development', () => {
    expect(filesPlace({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging' })).toBeNull();
    expect(filesPlace({ STUDIO_STORE: 'memory' })?.inbox.take).toBeTypeOf('function');
    const keys = {
      R2_ENDPOINT: 'https://a.example',
      R2_ACCESS_KEY_ID: 'b',
      R2_SECRET_ACCESS_KEY: 'c',
      R2_BUCKET_UPLOADS: 'up',
      R2_BUCKET_MEDIA: 'media',
    };
    const place = filesPlace({ ...keys, VERCEL: '1', VERCEL_TARGET_ENV: 'staging' });
    expect(place).not.toBeNull();
    expect(place?.inbox.take).toBeUndefined();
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
