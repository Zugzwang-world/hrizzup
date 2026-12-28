import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '@/lib/social/media/memory-storage.ts';
import { StorageUnavailable } from '@/lib/social/media/storage.ts';
import { inBucket, inFolder, type Objects, objects } from './objects.ts';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'hz-objects-'));
});
afterEach(() => {
  rmSync(folder, { recursive: true, force: true });
  vi.unstubAllEnvs();
});

const song = Uint8Array.from({ length: 5000 }, (_, at) => at % 251);
const bytesOf = async (read: Awaited<ReturnType<Objects['open']>>) =>
  new Uint8Array(await new Response(read?.body ?? null).arrayBuffer());

describe.each([
  ['a folder', () => inFolder(folder)],
  ['the bucket', () => inBucket(memoryStorage())],
])('%s', (_, make) => {
  it('gives back what was put in, whole and in pieces, and knows what it holds', async () => {
    const store = make();
    await store.put('studio/f_one/sound', song, 'audio/mpeg');
    await store.put('studio/f_two/320', song.slice(0, 7), 'image/webp');
    const whole = await store.open('studio/f_one/sound');
    expect(whole).toMatchObject({ status: 200, type: 'audio/mpeg', length: 5000 });
    expect(await bytesOf(whole)).toEqual(song);
    const piece = await store.open('studio/f_one/sound', 'bytes=100-199');
    expect(piece).toMatchObject({ status: 206, length: 100, range: 'bytes 100-199/5000' });
    expect(await bytesOf(piece)).toEqual(song.slice(100, 200));
    expect(await store.open('studio/f_one/sound', 'bytes=5000-')).toMatchObject({ status: 416 });
    expect(await store.open('studio/f_one/sound', 'bytes=0-1,5-6')).toMatchObject({ status: 200 });
    expect(await store.list('studio/f_one')).toEqual(new Map([['studio/f_one/sound', 5000]]));
    expect((await store.list('studio/')).size).toBe(2);
    expect(await store.remove('studio/f_one/sound')).toBe(true);
    expect(await store.open('studio/f_one/sound')).toBeNull();
    expect((await store.list('studio/')).size).toBe(1);
    // A thing that is gone already is as gone as it can be.
    expect(await store.remove('studio/f_one/sound')).toBe(true);
  });
});

it('a folder leaves its own ground for no key', async () => {
  writeFileSync(join(folder, 'mine'), 'mine');
  const store = inFolder(join(folder, 'inside'), () => 'text/plain');
  for (const key of ['../mine', 'a/../../mine', '/etc/passwd/../passwd', './mine', '']) {
    await expect(store.open(key), key).rejects.toThrow('Not an object key');
  }
});

it('the bucket says when it is away, and when it could not delete', async () => {
  const storage = memoryStorage();
  const store = inBucket(storage);
  for (const name of ['openMedia', 'removeMedia', 'listMedia']) storage.fail.add(name);
  await expect(store.open('shelf/a')).rejects.toThrow(StorageUnavailable);
  await expect(store.list('shelf/')).rejects.toThrow(StorageUnavailable);
  expect(await store.remove('shelf/a')).toBe(false);
});

it('stands on a folder in development, and on nothing at all where a site has no bucket', () => {
  expect(objects({ FILES_DIR: folder })).not.toBeNull();
  expect(objects({ VERCEL: '1', VERCEL_TARGET_ENV: 'staging', FILES_DIR: folder })).toBeNull();
});
