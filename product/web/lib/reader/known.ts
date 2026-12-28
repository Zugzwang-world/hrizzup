import type { Sort } from './card.ts';
import { isOurs } from './open.ts';

/** Places we know: some hand out what we need by a small address for just that (oEmbed), and some let no machine read at all. */
export type Known =
  | { is: 'closed'; says: string }
  | { is: 'open'; sort: Sort; ask: URL; better?: (picture: string) => string };

const photos = (name: string) =>
  `${name} doesn't let us read. Add three photos instead, and tell us in your own words.`;
const closed: [RegExp, string][] = [
  [/^(.+\.)?(instagram\.com|instagr\.am)$/, photos('Instagram')],
  [/^(.+\.)?(facebook\.com|fb\.com|fb\.me|fb\.watch)$/, photos('Facebook')],
  [/^(.+\.)?threads\.(net|com)$/, photos('Threads')],
  [
    /^(.+\.)?(linkedin\.com|lnkd\.in)$/,
    "LinkedIn doesn't let us read. Tell us in your own words instead.",
  ],
  [/^(.+\.)?(x|twitter)\.com$|^t\.co$/, "X doesn't let us read. Copy the words over instead."],
  [
    /^maps\.app\.goo\.gl$|^maps\.google\.[a-z.]+$|^goo\.gl$|^g\.(co|page)$/,
    "Google Maps doesn't let us read. Write the name and the address instead.",
  ],
];

const asking = (at: string, url: URL, more: Record<string, string> = {}) => {
  const ask = new URL(at);
  ask.search = new URLSearchParams({ url: url.href, format: 'json', ...more }).toString();
  return ask;
};

export function knownAt(url: URL): Known | null {
  const host = url.hostname.replace(/^(www|m|mobile|web|l)\./, '');
  if (isOurs(url))
    return {
      is: 'closed',
      says: 'This page is made on Hrizzup already. Put a link to it instead.',
    };
  const [first = '', second = '', third = ''] = url.pathname.split('/').filter(Boolean);
  for (const [names, says] of closed) if (names.test(host)) return { is: 'closed', says };
  if (/^google\.[a-z.]+$/.test(host) && first === 'maps')
    return {
      is: 'closed',
      says: "Google Maps doesn't let us read. Write the name and the address instead.",
    };

  if (/^(music\.)?youtube\.com$/.test(host) || host === 'youtu.be') {
    const isOne = host === 'youtu.be' ? first : /^(watch|shorts|live|playlist)$/.test(first);
    return isOne
      ? {
          is: 'open',
          sort: host.startsWith('music.') ? 'song' : 'film',
          ask: asking('https://www.youtube.com/oembed', url),
          // The small one has black bars.
          better: (picture) => picture.replace(/\/(hq|mq|sd)?default\.jpg$/, '/maxresdefault.jpg'),
        }
      : null;
  }
  if (host === 'vimeo.com' && first)
    return {
      is: 'open',
      sort: 'film',
      ask: asking('https://vimeo.com/api/oembed.json', url, { width: '1280' }),
    };
  if (host === 'open.spotify.com' && first)
    return { is: 'open', sort: 'song', ask: asking('https://open.spotify.com/oembed', url) };
  if (host === 'soundcloud.com' && second)
    return { is: 'open', sort: 'song', ask: asking('https://soundcloud.com/oembed', url) };
  if (host === 'mixcloud.com' && second)
    return { is: 'open', sort: 'song', ask: asking('https://www.mixcloud.com/oembed/', url) };
  if (host === 'tiktok.com' && second === 'video' && third)
    return { is: 'open', sort: 'film', ask: asking('https://www.tiktok.com/oembed', url) };
  return null;
}

/** What tells a place who sent somebody, and nothing about what is there. */
const FOLLOWS =
  /^(utm_\w+|si|feature|pp|fbclid|gclid|igshi?d?|mc_[ce]id|ref|ref_src|_branch_match_id|sfnsn|msclkid|yclid)$/i;
export function plain(url: URL): string {
  const kept = new URL(url);
  for (const name of [...kept.searchParams.keys()])
    if (FOLLOWS.test(name)) kept.searchParams.delete(name);
  return kept.href;
}
