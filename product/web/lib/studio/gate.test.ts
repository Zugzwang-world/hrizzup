import { createHash } from 'node:crypto';
import { filesOf, names } from '@hrizzup/shelf/files';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, POST } from '@/app/api/v1/shelf/route.ts';
import { type MemoryStorage, memoryStorage } from '@/lib/social/media/memory-storage.ts';
import { packOf } from '@/scripts/shelf-send.ts';
import { type Gate, type Known, knownFiles, PACK_BYTES, takePack, wanted } from './gate.ts';
import { inBucket } from './objects.ts';
import { typeOf } from './sealed.ts';

type File = [sha256: string, bytes: Uint8Array];
const fileOf = (words: string | Uint8Array): File => {
  const bytes = typeof words === 'string' ? new TextEncoder().encode(words) : words;
  return [createHash('sha256').update(bytes).digest('hex'), bytes];
};
const [page, song, stranger] = [fileOf('<h1>Bread</h1>'), fileOf('la la'), fileOf('not ours')];
const known = (...files: File[]): Known =>
  new Map(files.map(([sha256, bytes]) => [sha256, bytes.byteLength]));

let storage: MemoryStorage;
let gate: Gate;
beforeEach(() => {
  storage = memoryStorage();
  gate = { store: inBucket(storage), records: known(page, song) };
});
afterEach(() => vi.unstubAllEnvs());

const post = (body: Uint8Array, headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/v1/shelf', {
    method: 'POST',
    headers: {
      'content-type': 'application/octet-stream',
      'content-length': String(body.byteLength),
      ...headers,
    },
    body: new Uint8Array(body),
  });
const asking = () => new Request('http://localhost/api/v1/shelf');
const send = async (body: Uint8Array, headers?: Record<string, string>) => {
  const response = await takePack(post(body, headers), gate);
  expect(response.headers.get('cache-control')).toBe('no-store');
  return { status: response.status, ...((await response.json()) as object) };
};
/** A pack whose header says what it likes. */
const packSaying = (header: string, rest: Uint8Array = page[1]) => {
  const text = Buffer.from(header);
  const long = Buffer.alloc(4);
  long.writeUInt32BE(text.byteLength);
  return Buffer.concat([long, text, rest]);
};
const saying = (files: unknown[]) => JSON.stringify({ hz: 1, files });
const size = (file: File) => [file[0], file[1].byteLength];

describe('the gate', () => {
  it('takes files whose hashes are on the shelf, keeps each once, and never as something a browser runs', async () => {
    expect(await send(packOf([page, song]))).toEqual({ status: 200, ok: true, kept: 2, had: 0 });
    expect([...storage.media.keys()]).toEqual([`shelf/${page[0]}`, `shelf/${song[0]}`]);
    const kept = storage.media.get(`shelf/${page[0]}`);
    expect(kept?.contentType).toBe('application/octet-stream');
    expect(Buffer.from(page[1]).equals(kept?.bytes ?? Buffer.of())).toBe(true);
    storage.log.length = 0;
    expect(await send(packOf([page, song]))).toEqual({ status: 200, ok: true, kept: 0, had: 2 });
    expect(storage.log.filter((line) => line.startsWith('putMedia'))).toEqual([]);
  });

  const cut = packOf([page]).subarray(0, 40);
  const many = Array.from({ length: 201 }, (_, at) => fileOf(`file ${at}`));
  it.each<[string, () => Uint8Array, number, object]>([
    [
      'one changed byte',
      () => {
        const pack = packOf([song, page]);
        pack[pack.byteLength - 1] = 0x21;
        return pack;
      },
      403,
      { why: 'gone', at: 1 },
    ],
    ['a hash nobody knows', () => packOf([page, stranger]), 403, { why: 'gone', at: 1 }],
    [
      'a right hash with a wrong size',
      () => packSaying(saying([[page[0], 3]])),
      403,
      { why: 'gone', at: 0 },
    ],
    ['a file twice', () => packOf([page, page]), 400, { why: 'shape', at: 1 }],
    ['201 files', () => packOf(many), 400, { why: 'shape' }],
    ['no files', () => packOf([]), 400, { why: 'shape' }],
    ['a header that is cut off', () => cut, 400, { why: 'shape' }],
    ['a header that is no JSON', () => packSaying('{"hz":1,'), 400, { why: 'shape' }],
    [
      'a header with something else in it',
      () => packSaying(JSON.stringify({ hz: 1, files: [size(page)], type: 'text/html' })),
      400,
      { why: 'shape' },
    ],
    [
      'a header over 64 KB',
      () => packSaying(`${saying([size(page)])}${' '.repeat(65_536)}`),
      400,
      { why: 'shape' },
    ],
    ['a byte too many', () => Buffer.concat([packOf([page]), Buffer.of(0)]), 400, { why: 'shape' }],
    ['a byte too few', () => packOf([page]).subarray(0, -1), 400, { why: 'shape' }],
    ['three bytes', () => Buffer.of(0, 0, 0), 400, { why: 'shape' }],
  ])('refuses the whole pack for %s', async (_, make, status, says) => {
    expect(await send(make())).toMatchObject({ status, ok: false, ...says });
    expect(storage.media.size).toBe(0);
    expect(storage.log).toEqual([]);
  });

  it('refuses by its size, its length and its kind before anything of it is read', async () => {
    const unread = (headers: Record<string, string>) => {
      const request = new Request('http://localhost/api/v1/shelf', { method: 'POST', headers });
      Object.defineProperty(request, 'body', {
        get() {
          throw new Error('The body was read');
        },
      });
      return takePack(request, gate);
    };
    const type = { 'content-type': 'application/octet-stream' };
    expect((await unread({ ...type, 'content-length': String(PACK_BYTES + 1) })).status).toBe(413);
    expect((await unread(type)).status).toBe(411);
    expect((await unread({ ...type, 'content-length': 'much' })).status).toBe(411);
    expect((await unread({ 'content-type': 'text/html', 'content-length': '5' })).status).toBe(415);
  });

  it('refuses a body longer or shorter than it said', async () => {
    const pack = packOf([page]);
    for (const length of [pack.byteLength - 1, pack.byteLength + 1]) {
      expect(await send(pack, { 'content-length': String(length) })).toMatchObject({ status: 400 });
    }
    expect(storage.media.size).toBe(0);
  });

  it('counts packs from one address and from everybody, and says when to come again', async () => {
    const asked: string[] = [];
    const only = (name: string) => async (purpose: string) => {
      asked.push(purpose);
      return purpose === name
        ? { allowed: false as const, retryAfterSeconds: 9 }
        : { allowed: true as const };
    };
    for (const name of ['shelf-address', 'shelf-all']) {
      const response = await takePack(post(packOf([page])), { ...gate, mayCome: only(name) });
      expect(response.status).toBe(429);
      expect(response.headers.get('retry-after')).toBe('9');
    }
    expect(asked).toEqual(['shelf-address', 'shelf-address', 'shelf-all']);
    // Nonsense costs its sender, and never everybody else.
    await takePack(post(Uint8Array.of(1, 2, 3, 4, 5)), { ...gate, mayCome: only('') });
    expect(asked).toEqual(['shelf-address', 'shelf-address', 'shelf-all', 'shelf-address']);
    for (const name of ['shelf-asks-address', 'shelf-asks-all']) {
      expect((await wanted(asking(), { ...gate, mayCome: only(name) })).status).toBe(429);
    }
    expect(storage.log).toEqual([]);
  });

  it('lists storage once for many who ask at the same moment, and again after a failure', async () => {
    const lists = () => storage.log.filter((line) => line.startsWith('listMedia')).length;
    storage.fail.add('listMedia');
    expect((await wanted(asking(), gate)).status).toBe(503);
    storage.fail.clear();
    storage.log.length = 0;
    const answers = await Promise.all(Array.from({ length: 5 }, () => wanted(asking(), gate)));
    expect(answers.map(({ status }) => status)).toEqual([200, 200, 200, 200, 200]);
    expect(lists()).toBe(1);
  });

  it('says so when storage fails half way, and the same pack goes through later', async () => {
    const files = Array.from({ length: 25 }, (_, at) => fileOf(`crumb ${at}`));
    gate = { ...gate, records: known(...files) };
    storage.onCall = (name) => {
      if (name === 'putMedia' && storage.media.size >= 12) storage.fail.add('putMedia');
    };
    expect(await send(packOf(files))).toMatchObject({ status: 503, ok: false });
    const there = storage.media.size;
    expect(there).toBeGreaterThan(0);
    storage.onCall = null;
    storage.fail.clear();
    expect(await send(packOf(files))).toEqual({
      status: 200,
      ok: true,
      kept: 25 - there,
      had: there,
    });
  });

  it('tells a sender what is still missing', async () => {
    const wants = async () =>
      ((await (await wanted(asking(), gate)).json()) as { wants: unknown }).wants;
    expect(await wants()).toEqual([size(page), size(song)]);
    await send(packOf([page]));
    expect(await wants()).toEqual([size(song)]);
    expect((await wanted(asking(), { ...gate, store: null })).status).toBe(503);
  });

  it('is not there on production, and reads nothing', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const request = new Proxy(post(packOf([page])), {
      get() {
        throw new Error('The request was read');
      },
    });
    expect((await POST(request)).status).toBe(404);
    expect((await GET(request)).status).toBe(404);
  });
});

describe('the records the gate goes by', () => {
  it('name files with a safe path, a known ending, a size that fits a pack, and a hash', async () => {
    const all = await Promise.all(
      names().map(async (name) => [name, await filesOf(name)] as const),
    );
    expect(all.length).toBeGreaterThan(70);
    for (const [name, lines] of all) {
      expect(name).toMatch(/^[a-z]+\/[a-z0-9-]+@[1-9]\d*$/);
      for (const [path, bytes, sha256] of lines ?? []) {
        expect(path, name).toMatch(/^(?!.*\.\.)[A-Za-z0-9_-][A-Za-z0-9._/-]*$/);
        expect(typeOf(path), `${name} ${path}`).toBeDefined();
        expect(sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(bytes).toBeGreaterThan(0);
        expect(bytes, `${name} ${path}`).toBeLessThan(PACK_BYTES - 1024);
      }
    }
    expect((await knownFiles()).size).toBeGreaterThan(2000);
  });
});
