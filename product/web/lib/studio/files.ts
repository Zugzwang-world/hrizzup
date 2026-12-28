import { createReadStream } from 'node:fs';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import type { FileFacts } from '@hrizzup/page';
import { sharpOf } from '@/lib/social/media/image.ts';
import { sniff } from '@/lib/social/media/sniff.ts';
import { strongest } from './colours.ts';
import { Refusal } from './refusal.ts';

/** What a person's file may weigh, and all of one person's files together. */
export const FILE_BYTES = 20 * 1024 * 1024;
export const PERSON_BYTES = 100 * 1024 * 1024;
const MOST_PIXELS = 50_000_000;
/** The widths a picture is made in. The last is the largest we keep. */
const WIDTHS = [320, 1080, 2000] as const;

/** What a file really is, from its first bytes: never what the sender says. */
type Real = 'picture' | 'model' | { sound: string };
export function realOf(bytes: Uint8Array): Real | null {
  const text = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (text(0, 4) === 'glTF') return 'model';
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WAVE') return { sound: 'audio/wav' };
  if (text(0, 4) === 'OggS') return { sound: 'audio/ogg' };
  if (text(0, 4) === '\u001aE\u00df\u00a3') return { sound: 'audio/webm' };
  const real = sniff(bytes);
  if (real === 'mp3') return { sound: 'audio/mpeg' };
  if (real === 'mp4') return { sound: 'audio/mp4' };
  return real === null ? null : 'picture';
}

/** Somebody's files in a folder: the stand-in for the media bucket. */
export type FileShelf = {
  /** Keeps what the browser sent, as it came, until it has been looked at. */
  take(id: string, bytes: Uint8Array): Promise<void>;
  taken(id: string): Promise<Uint8Array | null>;
  keep(id: string, name: string, bytes: Uint8Array, type: string): Promise<void>;
  /** One size of a file, whole or a piece of it; null when it isn't there. */
  open(id: string, name: string): Promise<Opened | null>;
  forget(id: string): Promise<void>;
};
export type Opened = {
  type: string;
  bytes: number;
  read(from: number, to: number): ReadableStream<Uint8Array>;
};

const NAME = /^[a-z0-9_]{1,40}$/i;

export function filesIn(folder: string): FileShelf {
  // The notes for the build: without them it packs every file of the project that could be meant here.
  const at = (id: string, name = '') => {
    if (!NAME.test(id) || (name !== '' && !NAME.test(name))) throw new Error('Not a file name');
    return join(/* turbopackIgnore: true */ folder, id, name);
  };
  const write = async (path: string, bytes: Uint8Array) => {
    await writeFile(`${path}.new`, bytes);
    await rename(`${path}.new`, path);
  };
  return {
    async take(id, bytes) {
      await mkdir(at(id), { recursive: true });
      await write(at(id, 'taken'), bytes);
    },
    taken: (id) => readFile(/* turbopackIgnore: true */ at(id, 'taken')).catch(() => null),
    async keep(id, name, bytes, type) {
      await mkdir(at(id), { recursive: true });
      await write(`${at(id, name)}.type`, new TextEncoder().encode(type));
      await write(at(id, name), bytes);
    },
    async open(id, name) {
      if (!NAME.test(id) || !NAME.test(name) || name === 'taken') return null;
      const path = at(id, name);
      const [facts, type] = await Promise.all([
        stat(/* turbopackIgnore: true */ path).catch(() => null),
        readFile(/* turbopackIgnore: true */ `${path}.type`, 'utf8').catch(() => null),
      ]);
      if (!facts || type === null) return null;
      return {
        type,
        bytes: facts.size,
        read: (from, to) =>
          Readable.toWeb(
            createReadStream(/* turbopackIgnore: true */ path, { start: from, end: to }),
          ) as ReadableStream<Uint8Array>,
      };
    },
    async forget(id) {
      await rm(join(at(id), 'taken'), { force: true });
    },
  };
}

const wrongKind = () =>
  new Refusal('shape', "We can't read this file. Try a photo, a sound or a 3D file (.glb).");

/**
 * Looks at what really arrived and makes what is served: a picture upright, without anything the camera wrote into it, in up to three
 * widths, with its five strongest colours and a tiny blurred one for the first moment; a sound or a 3D file as it is.
 */
export async function look(
  shelf: FileShelf,
  id: string,
  sort: FileFacts['sort'],
): Promise<FileFacts> {
  const bytes = await shelf.taken(id);
  if (!bytes)
    throw new Refusal('gone', "That file didn't arrive. Your page is fine. Send it again.");
  if (bytes.byteLength > FILE_BYTES) throw new Refusal('full', 'A file can weigh 20 MB.');
  const real = realOf(bytes);
  if (real === null) throw wrongKind();
  const url = (name: string | number) => `/files/${id}/${name}`;
  if (sort === 'sound' || sort === 'model') {
    const isRight = sort === 'model' ? real === 'model' : typeof real === 'object';
    if (!isRight) throw wrongKind();
    await shelf.keep(id, sort, bytes, typeof real === 'object' ? real.sound : 'model/gltf-binary');
    await shelf.forget(id);
    return { id, sort, bytes: bytes.byteLength, url: url(sort) };
  }
  if (real !== 'picture') throw wrongKind();
  const facts = await picture(shelf, id, sort, bytes).catch((error: unknown) => {
    if (error instanceof Refusal) throw error;
    throw wrongKind();
  });
  await shelf.forget(id);
  return facts;
}

async function picture(
  shelf: FileShelf,
  id: string,
  sort: FileFacts['sort'],
  bytes: Uint8Array,
): Promise<FileFacts> {
  const sharp = await sharpOf();
  const open = () => sharp(bytes, { limitInputPixels: MOST_PIXELS, failOn: 'error' }).autoOrient();
  const [least, , most] = WIDTHS;
  const largest = await open()
    .resize({ width: most, height: most * 2, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  const { width: wide, height: tall } = largest.info;
  const sizes: [number, string][] = [];
  let weight = 0;
  for (const width of WIDTHS) {
    const isLargest = width >= wide || width === most;
    const made = isLargest
      ? largest.data
      : await sharp(largest.data).resize({ width }).webp({ quality: 80 }).toBuffer();
    await shelf.keep(id, String(width), made, 'image/webp');
    weight += made.byteLength;
    sizes.push([Math.min(width, wide), `/files/${id}/${width}`]);
    if (isLargest) break;
  }
  const pixels = await sharp(largest.data)
    .resize(64, 64, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const tiny = await sharp(largest.data)
    .resize({ width: 16, height: 16, fit: 'inside' })
    .webp({ quality: 40 })
    .toBuffer();
  return {
    id,
    sort,
    wide,
    tall,
    colours: strongest(pixels),
    small: `data:image/webp;base64,${tiny.toString('base64')}`,
    bytes: weight,
    url: sizes.at(-1)?.[1] ?? `/files/${id}/${least}`,
    sizes,
  };
}

/** What anybody may do with a file they know the address of: read it, in pieces, from anywhere. Never run it. */
const FILE_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Range',
  'Access-Control-Expose-Headers': 'Content-Range, Content-Length',
  'Cross-Origin-Resource-Policy': 'cross-origin',
  'Content-Security-Policy': "default-src 'none'; sandbox",
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
  'Accept-Ranges': 'bytes',
};

export const mayRead = (): Response =>
  new Response(null, {
    status: 204,
    headers: {
      ...FILE_HEADERS,
      'Access-Control-Allow-Methods': 'GET, HEAD',
      'Access-Control-Max-Age': '86400',
    },
  });

export const noFile = (): Response =>
  new Response(null, { status: 404, headers: { ...FILE_HEADERS, 'Cache-Control': 'no-store' } });

/** A file, or the piece of it that `Range` asks for: an iPhone plays no sound without that. */
export function serve(file: Opened, range: string | null, withBody = true): Response {
  const headers = {
    ...FILE_HEADERS,
    'Content-Type': file.type,
    'Cache-Control': 'public, max-age=31536000, immutable',
  };
  const asked = range === null ? null : pieceOf(range, file.bytes);
  if (asked === 'outside') {
    return new Response(null, {
      status: 416,
      headers: {
        ...headers,
        'Content-Range': `bytes */${file.bytes}`,
        'Cache-Control': 'no-store',
      },
    });
  }
  const [from, to] = asked ?? [0, file.bytes - 1];
  return new Response(withBody && file.bytes > 0 ? file.read(from, to) : null, {
    status: asked ? 206 : 200,
    headers: {
      ...headers,
      'Content-Length': String(to - from + 1),
      ...(asked ? { 'Content-Range': `bytes ${from}-${to}/${file.bytes}` } : {}),
    },
  });
}

/** One piece, from and to. Several at once, or anything odd, is answered with the whole file, as the standard allows. */
export function pieceOf(range: string, bytes: number): [number, number] | 'outside' | null {
  const found = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!found) return null;
  const [, first = '', last = ''] = found;
  if (first === '' && last === '') return null;
  if (first === '') {
    const count = Math.min(Number(last), bytes);
    return count === 0 ? 'outside' : [bytes - count, bytes - 1];
  }
  const from = Number(first);
  const to = last === '' ? bytes - 1 : Math.min(Number(last), bytes - 1);
  if (last !== '' && Number(last) < from) return null;
  return from >= bytes ? 'outside' : [from, to];
}
