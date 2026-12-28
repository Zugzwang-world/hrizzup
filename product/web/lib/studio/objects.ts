import { createReadStream } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { currentEnvironment } from '@/lib/env.ts';
import { pieceFrom, simpleRange } from '@/lib/social/media/piece.ts';
import { type MediaRead, mediaStorage, type Storage } from '@/lib/social/media/storage.ts';

/**
 * Where the builder keeps bytes, one interface over two places: the environment's media bucket, and a folder on this machine and in
 * tests. An object never changes once it is there. Its keys:
 *
 * - `shelf/<sha256>`: a file of an element, kept once however many elements share it (`gate.ts`, `embed.ts`);
 * - `studio/<id>/<size>`: a person's file;
 * - `studio/still/<name>.webp`: a photograph of a thing.
 *
 * What lies in the media bucket can be read at the bucket's own address too, without any of the seals our routes send. So an object
 * that a browser could run goes in as `application/octet-stream`, and its real type comes from the record.
 */
export type Objects = {
  /** The whole object, or the piece `range` asks for; null when it isn't there. Throws `StorageUnavailable` when nobody can say. */
  open(key: string, range?: string | null): Promise<MediaRead | null>;
  put(key: string, bytes: Uint8Array, type: string): Promise<void>;
  /** Every key that begins like this, with its size. */
  list(prefix: string): Promise<Map<string, number>>;
  /** Whether the object is gone now. Never throws. */
  remove(key: string): Promise<boolean>;
};

/** A bucket that hasn't begun to answer by then won't. The bytes themselves may take longer: a slow phone reads a song slowly. */
const BEGINS_MS = 10_000;

export function inBucket(storage: Storage): Objects {
  return {
    async open(key, range = null) {
      const simple = simpleRange(range);
      const late = new AbortController();
      const timer = setTimeout(() => late.abort(), BEGINS_MS);
      try {
        const { signal } = late;
        return await storage.openMedia(
          key,
          simple === null ? { signal } : { signal, range: simple },
        );
      } finally {
        clearTimeout(timer);
      }
    },
    put: (key, bytes, type) => storage.putMedia(key, bytes, type),
    list: (prefix) => storage.listMedia(prefix),
    remove: (key) => storage.removeMedia(key),
  };
}

const KEY = /^(?!.*(?:^|\/)\.)[\w./@-]{1,200}$/;
/** What a type is kept in, beside the object. */
const TYPE = '.type';

/** `typeOf` is for a folder somebody else filled, where no types lie beside the files. */
export function inFolder(folder: string, typeOf?: (key: string) => string): Objects {
  // The notes for the build: without them it packs every file of the project that could be meant here.
  const at = (key: string) => {
    if (!KEY.test(key)) throw new Error('Not an object key');
    return join(/* turbopackIgnore: true */ folder, key);
  };
  const write = async (path: string, bytes: Uint8Array | string) => {
    const half = `${path}.${process.pid}.${Math.random().toString(36).slice(2)}.new`;
    await writeFile(half, bytes);
    await rename(half, path);
  };
  return {
    async open(key, range = null) {
      const path = at(key);
      const [facts, type] = await Promise.all([
        stat(/* turbopackIgnore: true */ path).catch(() => null),
        typeOf?.(key) ??
          readFile(/* turbopackIgnore: true */ `${path}${TYPE}`, 'utf8').catch(() => null),
      ]);
      if (!facts?.isFile() || type === null) return null;
      return pieceFrom(
        facts.size,
        type,
        range,
        (start, end) =>
          Readable.toWeb(
            createReadStream(/* turbopackIgnore: true */ path, { start, end }),
          ) as ReadableStream<Uint8Array>,
      );
    },
    async put(key, bytes, type) {
      const path = at(key);
      await mkdir(dirname(path), { recursive: true });
      await write(`${path}${TYPE}`, type);
      await write(path, bytes);
    },
    async list(prefix) {
      const names = new Set(
        await readdir(/* turbopackIgnore: true */ folder, { recursive: true }).catch(() => []),
      );
      const found = new Map<string, number>();
      for (const name of names) {
        if (!name.startsWith(prefix) || !names.has(`${name}${TYPE}`)) continue;
        const facts = await stat(/* turbopackIgnore: true */ join(folder, name));
        if (facts.isFile()) found.set(name, facts.size);
      }
      return found;
    },
    async remove(key) {
      const path = at(key);
      await rm(path, { force: true });
      await rm(`${path}${TYPE}`, { force: true });
      return true;
    },
  };
}

type Env = Readonly<Record<string, string | undefined>>;

/** The folder on this machine: `FILES_DIR`, or beside the stand-in store. */
export const folderOf = (env: Env): string =>
  env.FILES_DIR ?? join(/* turbopackIgnore: true */ env.STUDIO_DIR ?? '/tmp/hz-studio', 'files');

/** This environment's objects: the media bucket, or in development without one (or with the stand-in store) a folder. */
export function objects(env: Env = process.env): Objects | null {
  const isHere = currentEnvironment(env) === 'development';
  const storage = isHere && env.STUDIO_STORE === 'memory' ? null : mediaStorage(env);
  if (storage) return inBucket(storage);
  return isHere ? inFolder(folderOf(env)) : null;
}
