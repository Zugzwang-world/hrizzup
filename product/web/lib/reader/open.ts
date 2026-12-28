import { lookup as lookUp } from 'node:dns/promises';
import type { IncomingMessage } from 'node:http';
import { request } from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import type { Readable } from 'node:stream';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';

/**
 * Opens an address somebody gave us, on the public web and nowhere else: `https` on its usual port, with a name, and only if every
 * place that name leads to is public. The connection then goes to exactly the places that were checked, so a name that answers
 * differently a moment later changes nothing. Each redirect is checked like the first address (docs/design/reading.md).
 */

export type Unreadable =
  /** Not an address of the public web. */
  | 'no-address'
  /** The place asks for a login, or refuses machines. */
  | 'refused'
  /** Nothing there, or nobody answers. */
  | 'away'
  | 'slow'
  /** Something is there, and it isn't what was asked for, or it is too large. */
  | 'not-that';
export class Unread extends Error {
  override name = 'Unread';
  readonly why: Unreadable;
  constructor(why: Unreadable) {
    super(why);
    this.why = why;
  }
}

/** Names that only mean something inside a house or a network. */
const INSIDE =
  /(^|\.)(local|localhost|localdomain|internal|intranet|private|lan|home|corp|arpa|onion|invalid|test)$/;

/** What somebody typed or pasted, as an address we may open. Null: it isn't one. */
export function publicUrl(text: string, base?: URL): URL | null {
  const typed = text.trim();
  if (typed === '' || typed.length > 2000) return null;
  let url: URL;
  try {
    // "mybakery.com" is what people write.
    url = new URL(base || /^[a-z][a-z\d+.-]*:/i.test(typed) ? typed : `https://${typed}`, base);
    if (url.protocol === 'http:') url = new URL(`https:${url.href.slice(5)}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/\.$/, '');
  const isPublicName =
    /^([a-z\d_]([a-z\d_-]{0,61}[a-z\d_])?\.)+[a-z][a-z\d-]*[a-z\d]$/.test(host) &&
    host.length < 254 &&
    isIP(host) === 0 &&
    !INSIDE.test(host);
  const isPlain = url.protocol === 'https:' && !url.username && !url.password && url.port === '';
  if (!isPublicName || !isPlain) return null;
  url.hash = '';
  // "instagram.com." is the same place.
  url.hostname = host;
  return url;
}

/** Ours: nothing there needs reading, and asking ourselves would count as one more visitor. */
export const isOurs = (url: URL): boolean =>
  /^(.+\.)?hrizzup\.com$|^hrizzup[a-z\d-]*\.vercel\.app$/.test(url.hostname);

const closed = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
] as const)
  closed.addSubnet(net, bits, 'ipv4');
/** All of IPv6 that is given out to the public lies in here… */
const given = new BlockList();
given.addSubnet('2000::', 3, 'ipv6');
/** …but for these: examples, and ways to write an IPv4 address inside one. */
for (const [net, bits] of [
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['3fff::', 20],
] as const)
  closed.addSubnet(net, bits, 'ipv6');

/** A place on the public internet: not this machine, not a network around it, not a cloud's own. */
export function isPublicPlace(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !closed.check(address, 'ipv4');
  if (family === 6) return given.check(address, 'ipv6') && !closed.check(address, 'ipv6');
  return false;
}

type Place = { address: string; family: number };
/** Only a test has others. */
export type Ways = {
  find(host: string): Promise<Place[]>;
  isPublic(address: string): boolean;
  port?: number;
  ca?: string;
};
const REAL: Ways = { find: (host) => lookUp(host, { all: true }), isPublic: isPublicPlace };

const checked =
  ({ find, isPublic }: Ways): LookupFunction =>
  (host, options, done) => {
    find(host).then(
      (places) => {
        const [first] = places;
        // One private place among them is enough: which one would be taken isn't ours to say.
        if (!first || !places.every(({ address }) => isPublic(address)))
          return done(new Unread('no-address'), []);
        if (options.all) done(null, places);
        else done(null, first.address, first.family);
      },
      () => done(new Unread('away'), []),
    );
  };

export type Asked = {
  /** For the `accept` header. */
  accept: string;
  /** Which content types are read at all. */
  takes: RegExp;
  /** Bytes, unpacked. More than that: `cut` keeps what came, otherwise it isn't read. */
  most: number;
  cut?: true;
  /** When it has to be done, redirects included. */
  ends: number;
  /** A redirect that leads here isn't followed: the answer says where to. */
  stopAt?: (url: URL) => boolean;
};
export type Opened =
  | { url: URL; type: string; bytes: Uint8Array<ArrayBuffer> }
  | { url: URL; stopped: true };

const REDIRECTS = 3;
/** Says who reads. A place that doesn't want us can tell. */
const NAME = 'Mozilla/5.0 (compatible; HrizzupReader/1.0; +https://hrizzup.com)';

export async function openPublic(from: URL, asked: Asked, ways: Ways = REAL): Promise<Opened> {
  const signal = AbortSignal.timeout(Math.max(1, asked.ends - Date.now()));
  let url = publicUrl(from.href);
  for (let hop = 0; hop <= REDIRECTS; hop++) {
    if (!url) throw new Unread('no-address');
    if (isOurs(url)) throw new Unread('refused');
    const answer = await ask(url, asked, ways, signal);
    const status = answer.statusCode ?? 0;
    if (status < 300 || status >= 400) {
      try {
        if ([401, 402, 403, 407, 429, 451, 999].includes(status)) throw new Unread('refused');
        if (status !== 200) throw new Unread('away');
        return { url, ...(await read(answer, asked, signal)) };
      } finally {
        answer.destroy();
      }
    }
    answer.destroy();
    url = publicUrl(answer.headers.location ?? '', url);
    if (url && asked.stopAt?.(url)) return { url, stopped: true };
  }
  throw new Unread('away');
}

function ask(url: URL, { accept }: Asked, ways: Ways, signal: AbortSignal) {
  return new Promise<IncomingMessage>((done, fail) => {
    const asking = request(
      url,
      {
        agent: false,
        signal,
        lookup: checked(ways),
        headers: {
          accept,
          'accept-encoding': 'gzip, br',
          'accept-language': 'en',
          'user-agent': NAME,
        },
        ...(ways.port ? { port: ways.port } : {}),
        ...(ways.ca ? { ca: ways.ca } : {}),
      },
      done,
    );
    asking.once('error', (error) => fail(asUnread(error, signal)));
    // An answer that wants to speak something else than HTTP ends without a word. Behind an answer this says nothing any more.
    asking.once('close', () => fail(asUnread(null, signal)));
    asking.end();
  });
}

const asUnread = (error: unknown, signal: AbortSignal): Unread => {
  if (signal.aborted) return new Unread('slow');
  return error instanceof Unread ? error : new Unread('away');
};

/** The body, unpacked as it comes: however small it travels, no more than `most` is ever held. */
async function read(
  answer: IncomingMessage,
  { takes, most, cut }: Asked,
  signal: AbortSignal,
): Promise<{ type: string; bytes: Uint8Array<ArrayBuffer> }> {
  const type = answer.headers['content-type']?.toLowerCase() ?? '';
  if (!takes.test(type)) throw new Unread('not-that');
  if (!cut && Number(answer.headers['content-length']) > most) throw new Unread('not-that');
  const packed = answer.headers['content-encoding']?.trim().toLowerCase() ?? '';
  const parts: Uint8Array[] = [];
  let size = 0;
  try {
    for await (const part of unpacked(answer, packed)) {
      const piece = part as Uint8Array;
      parts.push(piece);
      size += piece.byteLength;
      if (size <= most) continue;
      if (!cut) throw new Unread('not-that');
      break;
    }
  } catch (error) {
    throw asUnread(error, signal);
  }
  const bytes = new Uint8Array(Math.min(size, most));
  let at = 0;
  for (const part of parts) {
    bytes.set(part.subarray(0, bytes.length - at), at);
    at += part.byteLength;
  }
  return { type, bytes };
}

function unpacked(answer: IncomingMessage, packed: string): Readable {
  if (packed === '' || packed === 'identity') return answer;
  const unpack =
    packed === 'br'
      ? createBrotliDecompress()
      : packed === 'gzip' || packed === 'x-gzip'
        ? createGunzip()
        : packed === 'deflate'
          ? createInflate()
          : null;
  if (!unpack) throw new Unread('not-that');
  // Whatever breaks the one breaks the other, so nothing is left waiting.
  answer.once('error', (error) => unpack.destroy(error));
  unpack.once('close', () => answer.destroy());
  return answer.pipe(unpack);
}
