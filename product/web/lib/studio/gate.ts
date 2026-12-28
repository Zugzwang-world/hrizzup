import { createHash } from 'node:crypto';
import { filesOf, names } from '@hrizzup/shelf/files';
import { z } from 'zod';
import { LETTERS } from '@/lib/photographer/letters.ts';
import { StorageUnavailable } from '@/lib/social/media/storage.ts';
import { allow, visitor } from './allow.ts';
import { shelfKey } from './embed.ts';
import { readAtMost } from './handle.ts';
import { type Objects, objects } from './objects.ts';

/**
 * The hash gate (docs/design/embed.md): how the elements' files reach the site without a key. The records with every file's hash merge
 * first; then anybody may send the files, and one is taken only if its bytes have a hash that stands there. Nothing else can come in,
 * whoever sends it, so what is served is always what was reviewed.
 *
 * A pack: 4 bytes that say how long the header is (big-endian), the header `{"hz":1,"files":[["<sha256>",<bytes>],…]}`, then the files
 * one after another in that order, and nothing after the last. All of it goes in or none of it.
 */

export const PACK_BYTES = 4 * 1024 * 1024;
const HEADER_BYTES = 64 * 1024;
const PACK_FILES = 200;
const HOUR = 3600;
/** From one address, and in all. */
const PACKS = [
  { most: 120, seconds: HOUR },
  { most: 1000, seconds: HOUR },
] as const;
const QUESTIONS = [
  { most: 60, seconds: HOUR },
  { most: 300, seconds: HOUR },
] as const;
/** How old a running function's memory of what storage holds may be: for a pack (one sent again costs no write), and for the list of wants. */
const PACK_REMEMBERS_MS = 60_000;
const WANTS_REMEMBERS_MS = 5_000;

const headerSchema = z.strictObject({
  hz: z.literal(1),
  files: z
    .array(z.tuple([z.string().regex(/^[0-9a-f]{64}$/), z.number().int().min(1)]))
    .min(1)
    .max(PACK_FILES),
});

type Bytes = Uint8Array;
/** `at`: which file of the pack, counted from 0. */
type No = {
  status: number;
  why: 'shape' | 'full' | 'gone' | 'slow-down';
  says: string;
  at?: number;
};

/** What may come in: the files the elements' records name and the camera's typefaces, each hash with its size. */
export type Known = ReadonlyMap<string, number>;
let known: Promise<Known> | undefined;
export function knownFiles(): Promise<Known> {
  known ??= Promise.all(names().map(filesOf)).then(
    (all) =>
      new Map([
        ...all.flatMap((lines) => lines ?? []).map(([, bytes, sha256]) => [sha256, bytes] as const),
        ...LETTERS.flatMap(({ pieces }) => pieces),
      ]),
  );
  return known;
}

/** The files of a pack, each with the hash it claims, or why it isn't one. No hash is worked out yet. */
export function unpack(pack: Bytes, records: Known): { files: [string, Bytes][] } | No {
  const no = (says: string, at?: number): No => ({
    status: 400,
    why: 'shape',
    says,
    ...(at === undefined ? {} : { at }),
  });
  if (pack.byteLength < 4) return no('This is no pack.');
  const long = new DataView(pack.buffer, pack.byteOffset, 4).getUint32(0);
  if (long > HEADER_BYTES || 4 + long > pack.byteLength) return no("The header isn't whole.");
  const read = headerSchema.safeParse(jsonOf(pack.subarray(4, 4 + long)));
  if (!read.success) return no("The header can't be read.");
  const files: [string, Bytes][] = [];
  const seen = new Set<string>();
  let from = 4 + long;
  for (const [at, [sha256, bytes]] of read.data.files.entries()) {
    if (seen.has(sha256)) return no('This file is in the pack twice.', at);
    seen.add(sha256);
    if (records.get(sha256) !== bytes) {
      return { ...no('No record on the shelf names this file.', at), status: 403, why: 'gone' };
    }
    files.push([sha256, pack.subarray(from, from + bytes)]);
    from += bytes;
  }
  if (from !== pack.byteLength) return no("The sizes don't add up to what came.");
  return { files };
}

function jsonOf(bytes: Bytes): unknown {
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    return undefined;
  }
}

const held = new WeakMap<Objects, { at: number; keys: Promise<Set<string>> }>();
/** The hashes storage holds, as they were at most `old` milliseconds ago, plus what this function stored since. Many asking at once share one list. */
function holds(store: Objects, old: number): Promise<Set<string>> {
  const kept = held.get(store);
  if (kept && Date.now() - kept.at < old) return kept.keys;
  const keys = store
    .list(shelfKey(''))
    .then((all) => new Set([...all.keys()].map((key) => key.slice(shelfKey('').length))));
  held.set(store, { at: Date.now(), keys });
  keys.catch(() => held.delete(store));
  return keys;
}

const NEVER_KEPT = { 'Cache-Control': 'no-store' };
const refuse = ({ status, ...no }: No, more: Record<string, string> = {}): Response =>
  Response.json({ ok: false, ...no }, { status, headers: { ...NEVER_KEPT, ...more } });
const tooMany = (wait: number): Response =>
  refuse(
    { status: 429, why: 'slow-down', says: 'Too much at once. Wait a little.' },
    { 'Retry-After': String(wait) },
  );
const later = (): Response =>
  refuse(
    { status: 503, why: 'slow-down', says: "Storage can't be reached. Send it again." },
    { 'Retry-After': '5' },
  );

export type Gate = { store?: Objects | null; records?: Known; mayCome?: typeof allow };

/** Takes a pack. The cheap refusals come first, and nothing is stored before every hash was right. */
export async function takePack(
  request: Request,
  { store = theStore(), records, mayCome = allow }: Gate = {},
): Promise<Response> {
  const { headers } = request;
  if (headers.get('content-type')?.split(';')[0]?.trim() !== 'application/octet-stream') {
    return refuse({ status: 415, why: 'shape', says: 'Send application/octet-stream.' });
  }
  const length = Number(headers.get('content-length') ?? Number.NaN);
  if (!Number.isSafeInteger(length)) {
    return refuse({ status: 411, why: 'shape', says: 'Say how long the pack is.' });
  }
  if (length > PACK_BYTES) {
    return refuse({ status: 413, why: 'full', says: 'A pack holds at most 4 MB.' });
  }
  const one = await mayCome('shelf-address', visitor(headers), PACKS[0]);
  if (!one.allowed) return tooMany(one.retryAfterSeconds);
  if (!store) return later();
  const pack = await readAtMost(request, length);
  if (pack === null || pack.byteLength !== length) {
    return refuse({ status: 400, why: 'shape', says: "This isn't as long as it said." });
  }
  const read = unpack(pack, records ?? (await knownFiles()));
  if ('why' in read) return refuse(read);
  // Counted only now, so nonsense from a few addresses can't close the gate to everybody.
  const all = await mayCome('shelf-all', 'all', PACKS[1]);
  if (!all.allowed) return tooMany(all.retryAfterSeconds);
  for (const [at, [sha256, bytes]] of read.files.entries()) {
    if (createHash('sha256').update(bytes).digest('hex') === sha256) continue;
    return refuse({ status: 403, why: 'gone', says: "This file isn't the one it says.", at });
  }
  try {
    const has = await holds(store, PACK_REMEMBERS_MS);
    const fresh = read.files.filter(([sha256]) => !has.has(sha256));
    for (let from = 0; from < fresh.length; from += 10) {
      await Promise.all(
        fresh.slice(from, from + 10).map(async ([sha256, bytes]) => {
          // Never as what it is: the bucket has a public address of its own, where a page would run without its seal.
          await store.put(shelfKey(sha256), bytes, 'application/octet-stream');
          has.add(sha256);
        }),
      );
    }
    const answer = { ok: true, kept: fresh.length, had: read.files.length - fresh.length };
    return Response.json(answer, { headers: NEVER_KEPT });
  } catch (error) {
    if (error instanceof StorageUnavailable) return later();
    throw error;
  }
}

/** What the records name and storage lacks, so a sender knows what to pack. */
export async function wanted(
  { headers }: Pick<Request, 'headers'>,
  { store = theStore(), records, mayCome = allow }: Gate = {},
): Promise<Response> {
  const one = await mayCome('shelf-asks-address', visitor(headers), QUESTIONS[0]);
  const all = one.allowed ? await mayCome('shelf-asks-all', 'all', QUESTIONS[1]) : one;
  if (!all.allowed) return tooMany(all.retryAfterSeconds);
  if (!store) return later();
  try {
    const has = await holds(store, WANTS_REMEMBERS_MS);
    const wants = [...(records ?? (await knownFiles()))].filter(([sha256]) => !has.has(sha256));
    return Response.json({ wants }, { headers: NEVER_KEPT });
  } catch (error) {
    if (error instanceof StorageUnavailable) return later();
    throw error;
  }
}

let mine: Objects | null | undefined;
/** One for each running function, so that it can remember what it holds. */
function theStore(): Objects | null {
  mine ??= objects();
  return mine;
}
