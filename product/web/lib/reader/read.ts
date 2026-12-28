import { outsidePlayer } from '@/components/sheet/players.ts';
import { type Card, cardOf, short } from './card.ts';
import { knownAt, plain } from './known.ts';
import { type Asked, openPublic, publicUrl, Unread, type Ways } from './open.ts';
import { saidBy, tidy } from './page.ts';

/** Reads a public address for its owner: what it is, what it is called, who made it, and pictures to choose from. */
export type Read = Card & {
  /** The address to keep: where a short one led, without what follows people around. */
  to: string;
  /** Who plays it on a page of ours, after a tap. */
  player?: string;
};

/** For all of it, the pictures too. */
export const LASTS_MS = 6_000;
const PAGE = {
  accept: 'text/html,application/xhtml+xml;q=0.9,image/*;q=0.5',
  takes: /^(text\/html|application\/xhtml\+xml|image\/)/,
  most: 2 * 1024 * 1024,
  cut: true,
} as const;
const JSON_ONLY = { accept: 'application/json', takes: /json/, most: 200_000 } as const;

/** A place that lets no machine read, with the line its owner reads. */
export class Closed extends Error {
  override name = 'Closed';
}

export async function readLink(typed: string, ends: number, ways?: Ways): Promise<Read> {
  let url = publicUrl(typed);
  if (!url) throw new Unread('no-address');
  // A short address may lead to a place we know.
  for (let turn = 0; turn < 3; turn++) {
    const known = knownAt(url);
    if (known?.is === 'closed') throw new Closed(known.says);
    if (known) return finished(await askPlace(url, known, ends, ways), url);
    const from = url;
    const opened = await openPublic(
      url,
      { ...PAGE, ends, stopAt: (next) => next.host !== from.host && knownAt(next) !== null },
      ways,
    );
    url = opened.url;
    if ('stopped' in opened) continue;
    const { type, bytes } = opened;
    if (type.startsWith('image/')) {
      const title = short(tidy(nameOf(url).replace(/[-_+]+/g, ' ')), 120) || 'A picture';
      return finished({ sort: 'picture', title, pictures: [[url.href]] }, url);
    }
    return finished(cardOf(saidBy(textOf(bytes, type)), url), url);
  }
  throw new Unread('away');
}

/** What the file at an address is called, without its ending. */
function nameOf(url: URL): string {
  const name = (url.pathname.split('/').at(-1) ?? '').replace(/\.\w+$/, '');
  try {
    return decodeURIComponent(name);
  } catch {
    // Not every "%" there is written the way it should be.
    return name.replace(/%[\da-f]{0,2}/gi, ' ');
  }
}

const TEXT = {
  accept: 'text/html,application/json,text/*;q=0.9,application/xml;q=0.8',
  takes: /^(text\/|application\/(json|[\w.+-]+\+json|xml|[\w.+-]+\+xml|gpx|x-subrip))/,
  most: 1024 * 1024,
} as const;
/** What stands at an address, word for word, for an element that knows what to do with it. */
export async function readText(
  typed: string,
  ways?: Ways,
): Promise<{ to: string; sort: 'page' | 'data' | 'words'; body: string }> {
  const url = publicUrl(typed);
  if (!url) throw new Unread('no-address');
  const isClosed = (at: URL) => knownAt(at)?.is === 'closed';
  const opened = isClosed(url)
    ? ({ url, stopped: true } as const)
    : await openPublic(url, { ...TEXT, ends: Date.now() + LASTS_MS, stopAt: isClosed }, ways);
  if ('stopped' in opened) {
    const known = knownAt(opened.url);
    throw known?.is === 'closed' ? new Closed(known.says) : new Unread('refused');
  }
  const { type, bytes } = opened;
  return {
    to: plain(opened.url),
    sort: /html/.test(type) ? 'page' : /json|xml|gpx/.test(type) ? 'data' : 'words',
    body: textOf(bytes, type),
  };
}

function finished(card: Card, url: URL): Read {
  const to = plain(url);
  const player = outsidePlayer(to)?.name;
  return { ...card, to, ...(player ? { player } : {}) };
}

/** What a place hands out for just this. Its own page is read beside it where the small answer doesn't say who made it. */
async function askPlace(
  url: URL,
  known: Extract<NonNullable<ReturnType<typeof knownAt>>, { is: 'open' }>,
  ends: number,
  ways?: Ways,
): Promise<Card> {
  const isSpotify = url.hostname.endsWith('spotify.com');
  const [small, page] = await Promise.all([
    openPublic(known.ask, { ...JSON_ONLY, ends }, ways),
    isSpotify ? openPublic(url, { ...PAGE, ends }, ways).catch(() => null) : null,
  ]);
  if (!('bytes' in small)) throw new Unread('away');
  let said: Record<string, unknown>;
  try {
    said = JSON.parse(new TextDecoder().decode(small.bytes)) ?? {};
  } catch {
    throw new Unread('not-that');
  }
  const line = (name: string) => (typeof said[name] === 'string' ? tidy(said[name]) : '');
  let by = line('author_name');
  if (!by && page && 'bytes' in page) {
    // "Rick Astley · Whenever You Need Somebody · Song · 1987"
    const [about = ''] = saidBy(textOf(page.bytes, page.type)).tags.get('og:description') ?? [];
    const parts = about.split(' · ');
    if (parts.length > 2 && parts.some((part) => /^(song|single|album|ep)$/i.test(part)))
      by = parts[0] ?? '';
  }
  const title = line('title');
  if (!title) throw new Unread('away');
  // SoundCloud says "Flickermood by Forss", and who made it once more.
  const isTwice = by !== '' && title.toLowerCase().endsWith(` by ${by.toLowerCase()}`);
  const picture = publicUrl(line('thumbnail_url'));
  return {
    sort: known.sort,
    title: short(isTwice ? title.slice(0, -by.length - 4) : title, 120),
    ...(by ? { by: short(by, 120) } : {}),
    pictures: picture
      ? [[...new Set([known.better?.(picture.href) ?? picture.href, picture.href])]]
      : [],
  };
}

/** A page's text in the letters it says it is written in. */
function textOf(bytes: Uint8Array, type: string): string {
  const told =
    /charset\s*=\s*["']?([\w-]+)/i.exec(type)?.[1] ??
    /<meta[^>]{0,200}charset\s*=\s*["']?([\w-]+)/i.exec(
      new TextDecoder('latin1').decode(bytes.subarray(0, 2048)),
    )?.[1];
  try {
    return new TextDecoder(told ?? 'utf-8').decode(bytes);
  } catch {
    return new TextDecoder().decode(bytes);
  }
}

const PICTURE: Omit<Asked, 'ends'> = {
  accept: 'image/webp,image/jpeg,image/png',
  takes: /^(image\/(?!svg|x-icon|vnd)|application\/octet-stream|binary\/)/,
  most: 2 * 1024 * 1024,
};
/** The first of these that is there. Null: none is. */
export async function openPicture(
  addresses: readonly string[],
  ends: number,
  ways?: Ways,
): Promise<Uint8Array<ArrayBuffer> | null> {
  for (const address of addresses) {
    const url = publicUrl(address);
    if (!url || Date.now() >= ends) continue;
    const got = await openPublic(url, { ...PICTURE, ends }, ways).catch(() => null);
    if (got && 'bytes' in got && got.bytes.byteLength > 0) return got.bytes;
  }
  return null;
}
