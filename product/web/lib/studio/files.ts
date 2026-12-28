import { randomBytes } from 'node:crypto';
import type { FileFacts } from '@hrizzup/page';
import { currentEnvironment } from '@/lib/env.ts';
import { sharpOf } from '@/lib/social/media/image.ts';
import { sniff } from '@/lib/social/media/sniff.ts';
import { mediaStorage, type Storage, StorageChanged } from '@/lib/social/media/storage.ts';
import { strongest } from './colours.ts';
import { folderOf, inBucket, inFolder, type Objects } from './objects.ts';
import { Refusal } from './refusal.ts';
import { secondsOf } from './seconds.ts';

/**
 * People's own files: pictures, cut-outs, ink, sounds and 3D files. The browser that has one names it, puts its bytes straight where
 * `Inbox` says, and `look` finds out what really came and makes from it what is served at `/files/<id>/<size>`. Nothing the camera or
 * the sender wrote into a picture survives, and nothing is ever believed that only the sender says.
 */

/** What a person's file may weigh, and all of one person's files together. */
export const FILE_BYTES = 20 * 1024 * 1024;
export const PERSON_BYTES = 100 * 1024 * 1024;
const MOST_PIXELS = 50_000_000;
const MOST_SECONDS = 20;
/** The widths a phone takes, in the smallest format there is; and the largest we keep, which print and link previews can read too. */
const WIDTHS = [400, 760, 1200] as const;
const LARGEST = 2000;

/** Where a browser puts what it sends. Nobody reads it there but `look`, and what is left lying is swept away after a day. */
export type Inbox = {
  /** Where to PUT the bytes, with exactly these headers. */
  address(id: string, type: string, bytes: number): Promise<Address>;
  /** What came, or null when nothing did. */
  taken(id: string): Promise<Uint8Array | null>;
  clear(id: string): Promise<void>;
  /** Only on this machine, where there is no bucket: takes the bytes for one. */
  take?(id: string, bytes: Uint8Array): Promise<void>;
};
export type Address = { url: string; headers: Record<string, string> };

export type Place = { objects: Objects; inbox: Inbox };

/** How long a browser has for the sending itself. */
const PUT_SECONDS = 600;
const FILE_ID = /^[fd]_[A-Za-z0-9]{16}$/;
const keyOf = (id: string, size = ''): string => {
  if (!FILE_ID.test(id)) throw new Error('Not a file id');
  return size ? `studio/${id}/${size}` : `studio/${id}`;
};

export const bucketPlace = (storage: Storage): Place => ({
  objects: inBucket(storage),
  inbox: {
    async address(id, type, bytes) {
      const put = { key: keyOf(id), contentType: type, bytes, seconds: PUT_SECONDS };
      const { url } = await storage.presignPut(put);
      // The length is signed as well; a browser sets that one itself.
      return { url, headers: { 'Content-Type': type } };
    },
    async taken(id) {
      const head = await storage.head(keyOf(id));
      if (!head) return null;
      if (head.size > FILE_BYTES) throw tooBig();
      try {
        return await storage.read(keyOf(id), { ifMatch: head.etag, maxBytes: FILE_BYTES });
      } catch (error) {
        // Sent once more in this very moment: whoever sent it asks again.
        if (error instanceof StorageChanged) return null;
        throw error;
      }
    },
    clear: (id) => storage.removeUpload(keyOf(id)),
  },
});

export function folderPlace(folder: string): Place {
  const objects = inFolder(folder);
  const at = (id: string) => `inbox/${keyOf(id)}`;
  return {
    objects,
    inbox: {
      address: async (id, type) => ({
        url: `/api/studio/put/${id}`,
        headers: { 'Content-Type': type },
      }),
      async taken(id) {
        const found = await objects.open(at(id));
        return found?.body ? new Uint8Array(await new Response(found.body).arrayBuffer()) : null;
      },
      async clear(id) {
        await objects.remove(at(id));
      },
      take: (id, bytes) => objects.put(at(id), bytes, 'application/octet-stream'),
    },
  };
}

type Env = Readonly<Record<string, string | undefined>>;

/** This environment's place for files: its buckets, or in development without them (or with the stand-in store) a folder. */
export function filesPlace(env: Env = process.env): Place | null {
  const isHere = currentEnvironment(env) === 'development';
  const storage = isHere && env.STUDIO_STORE === 'memory' ? null : mediaStorage(env);
  if (storage) return bucketPlace(storage);
  return isHere ? folderPlace(folderOf(env)) : null;
}

/** What a file really is, from its first bytes: never what the sender says. */
type Real = 'picture' | 'model' | 'apple' | { sound: string };
export function realOf(bytes: Uint8Array): Real | null {
  const text = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (text(0, 4) === 'glTF') return 'model';
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WAVE') return { sound: 'audio/wav' };
  if (text(0, 4) === 'OggS') return { sound: 'audio/ogg' };
  if (text(0, 4) === '\u001aE\u00df\u00a3') return { sound: 'audio/webm' };
  if (text(4, 8) === 'ftyp' && /^(hei[cfmsx]|hev[cmsx]|mif1|msf1)$/.test(text(8, 12))) {
    return 'apple';
  }
  const real = sniff(bytes);
  if (real === 'mp3') return { sound: 'audio/mpeg' };
  if (real === 'mp4') return { sound: 'audio/mp4' };
  return real === null ? null : 'picture';
}

const tooBig = () => new Refusal('full', 'A file can weigh 20 MB.');
const wrongKind = () =>
  new Refusal('shape', "We can't read this file. Try a photo, a sound or a 3D file (.glb).");
const apples = () =>
  new Refusal(
    'shape',
    "This photo is in Apple's own format. Send it from the phone, or export it as JPEG.",
  );

/** What `look` found and made: the facts everybody sees, and where each object lies. `facts.bytes` is what they weigh together. */
export type Looked = { facts: FileFacts; objects: string[] };
type Made = { name: string; wide: number; bytes: Uint8Array; type: string };

/**
 * Looks at what really arrived and makes what is served: a picture upright, without anything the camera wrote into it, in up to four
 * widths, with its five strongest colours and a tiny blurred one for the first moment; a sound or a 3D file as it is.
 *
 * Every look writes under names of its own (`400-k3v9x2mq`), so two at the same time never touch each other's objects, and one that
 * isn't kept can take its own away.
 */
export async function look(
  { inbox, objects }: Place,
  id: string,
  sort: FileFacts['sort'],
): Promise<Looked> {
  const bytes = await inbox.taken(id);
  if (!bytes)
    throw new Refusal('gone', "That file didn't arrive. Your page is fine. Send it again.");
  return lookAt(objects, id, bytes, sort);
}

/** The same, for bytes that are here already. */
export async function lookAt(
  objects: Objects,
  id: string,
  bytes: Uint8Array,
  sort: FileFacts['sort'],
): Promise<Looked> {
  if (bytes.byteLength > FILE_BYTES) throw tooBig();
  const { sizes, facts } = await made(bytes, sort);
  const own = randomBytes(8).toString('hex').slice(0, 8);
  const put = sizes.map((one) => ({ ...one, name: `${one.name}-${own}` }));
  await putAll(
    objects,
    put.map((one) => ({ ...one, key: keyOf(id, one.name) })),
  );
  const addresses = put.map(({ name, wide }): [number, string] => [wide, `/files/${id}/${name}`]);
  return {
    facts: {
      id,
      sort,
      ...facts,
      bytes: put.reduce((sum, one) => sum + one.bytes.byteLength, 0),
      url: addresses.at(-1)?.[1] ?? '',
      ...(facts.wide === undefined ? {} : { sizes: addresses }),
    },
    objects: put.map((one) => keyOf(id, one.name)),
  };
}

/** All of them, or none: one that didn't get through takes the others with it. */
async function putAll(objects: Objects, all: { key: string; bytes: Uint8Array; type: string }[]) {
  const tried = await Promise.allSettled(
    all.map((one) => objects.put(one.key, one.bytes, one.type)),
  );
  const failed = tried.find((one) => one.status === 'rejected');
  if (!failed) return;
  await Promise.all(all.map((one) => objects.remove(one.key)));
  throw failed.reason;
}

async function made(
  bytes: Uint8Array,
  sort: FileFacts['sort'],
): Promise<{ sizes: Made[]; facts: Partial<FileFacts> }> {
  const real = realOf(bytes);
  if (real === 'apple') throw apples();
  if (sort === 'model' && real === 'model') {
    return { sizes: [{ name: 'model', wide: 0, bytes, type: 'model/gltf-binary' }], facts: {} };
  }
  if (sort === 'sound' && typeof real === 'object' && real !== null) {
    const seconds = await secondsOf(bytes, real.sound);
    return {
      sizes: [{ name: 'sound', wide: 0, bytes, type: real.sound }],
      facts: seconds === undefined ? {} : { seconds },
    };
  }
  if (sort === 'model' || sort === 'sound' || real !== 'picture') throw wrongKind();
  return pictures(bytes).catch(() => {
    throw wrongKind();
  });
}

async function pictures(bytes: Uint8Array): Promise<{ sizes: Made[]; facts: Partial<FileFacts> }> {
  const sharp = await sharpOf();
  // Drawn once at the largest size; everything smaller is made from that.
  const { data, info } = await sharp(bytes, { limitInputPixels: MOST_PIXELS, failOn: 'error' })
    .timeout({ seconds: MOST_SECONDS })
    .autoOrient()
    .resize({ width: LARGEST, height: LARGEST * 2, fit: 'inside', withoutEnlargement: true })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: wide, height: tall, channels } = info;
  const drawn = () => sharp(data, { raw: { width: wide, height: tall, channels } });
  const smaller = WIDTHS.filter((width) => width < wide).map(async (width): Promise<Made> => {
    const made = await drawn().resize({ width }).avif({ quality: 50, effort: 2 }).toBuffer();
    return { name: String(width), wide: width, bytes: made, type: 'image/avif' };
  });
  const [largest, pixels, tiny, ...sizes] = await Promise.all([
    drawn().webp({ quality: 82 }).toBuffer(),
    drawn().resize(64, 64, { fit: 'fill' }).toColourspace('srgb').ensureAlpha().raw().toBuffer(),
    drawn().resize({ width: 16, height: 16, fit: 'inside' }).webp({ quality: 40 }).toBuffer(),
    ...smaller,
  ]);
  return {
    sizes: [...sizes, { name: String(LARGEST), wide, bytes: largest, type: 'image/webp' }],
    facts: {
      wide,
      tall,
      colours: strongest(pixels),
      small: `data:image/webp;base64,${tiny.toString('base64')}`,
    },
  };
}
