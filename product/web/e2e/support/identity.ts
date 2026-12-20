/**
 * What the identity journeys share (docs/design/pages.md, section 12, T19 and T21): reading a page's HTML for its robots
 * rule, the purge test's rule for reads that follow a write, and the capitals of an address. Plain functions, so
 * `identity.test.ts` holds each to its rule without a browser, a deployment or a sign-in.
 */

/** What a read of a page gave: when it was sent (ms), its status, what the edge said about its copy, and its HTML. */
export type Read = {
  /** Milliseconds since the write call answered, at the moment the read was sent. */
  sentAt: number;
  status: number;
  /** `x-vercel-cache`: HIT, MISS, STALE, PRERENDER, REVALIDATED or BYPASS; undefined off Vercel. */
  cache: string | undefined;
  text: string;
};

/** The words of a page's `<meta name="robots">`, or `null` when it has none. */
export function robotsOf(html: string): string[] | null {
  for (const tag of html.match(/<meta\s[^>]*>/gi) ?? []) {
    if (!/\bname\s*=\s*"robots"/i.test(tag)) continue;
    const content = /\bcontent\s*=\s*"([^"]*)"/i.exec(tag)?.[1];
    return (content ?? '').split(',').map((word) => word.trim().toLowerCase());
  }
  return null;
}

/** Whether a page's HTML asks search engines to keep it out of their results. */
export const isNoindex = (html: string): boolean => robotsOf(html)?.includes('noindex') ?? false;

/**
 * Reads that follow a write, judged by section 12's rule. The reads were sent one at a time, each 250 ms after the one before
 * was sent (or as soon as that one had answered), from the moment the write answered until 6,000 ms after it. Reads may show the
 * old content until the purge reaches the edge, so nothing is asked of them until one shows the new. Then:
 *
 * - the first read showing the new content was sent within 1,500 ms of the answer, and (where there is an edge) said `MISS`: a
 *   render after a delete, never a kept copy or one refreshed in the background;
 * - every later read shows the new content too, up to 6,000 ms after the answer, past the second purge at 5 seconds.
 *
 * Returns the problems, as lines for a failure's message, and the first new read's delay for the test's output.
 */
export function judgeReads(
  reads: readonly Read[],
  isNew: (read: Read) => boolean,
  onEdge: boolean,
): { problems: string[]; firstNewMs: number | null } {
  const problems: string[] = [];
  const first = reads.findIndex(isNew);
  if (first === -1) {
    problems.push(`none of ${reads.length} reads ever showed the new content`);
    return { problems, firstNewMs: null };
  }
  const read = reads[first] as Read;
  if (read.sentAt > 1500) {
    problems.push(
      `the first read showing the new content was sent ${read.sentAt} ms after the write, not within 1500`,
    );
  }
  if (onEdge && read.cache !== 'MISS') {
    problems.push(
      `the first read showing the new content said x-vercel-cache: ${read.cache}, not MISS`,
    );
  }
  reads.slice(first + 1).forEach((later) => {
    if (!isNew(later)) {
      problems.push(
        `a read sent ${later.sentAt} ms after the write showed the old content after one had shown the new (${later.cache ?? 'no cache header'})`,
      );
    }
  });
  return { problems, firstNewMs: read.sentAt };
}

/**
 * A random capitalisation of `text` with at least one capital in it (new each call), for an address that must be sent to its
 * lower-case form. `random` gives a number from 0 up to, not including, 1.
 */
export function randomCapitals(text: string, random: () => number = Math.random): string {
  const letters = [...text];
  const at = letters.flatMap((letter, index) => (/[a-z]/.test(letter) ? [index] : []));
  if (at.length === 0) throw new Error('There is nothing to capitalise');
  let out = letters.map((letter) =>
    /[a-z]/.test(letter) && random() < 0.5 ? letter.toUpperCase() : letter,
  );
  if (out.join('') === text) {
    const index = at[Math.floor(random() * at.length)] as number;
    out = letters.map((letter, position) => (position === index ? letter.toUpperCase() : letter));
  }
  return out.join('');
}

/** What a top-level file of `app/` means to the address bar: the address it makes, or `null` for a file that isn't one. */
export const APP_FILES: Readonly<Record<string, string | null>> = {
  // Not addresses of their own.
  'layout.tsx': null,
  'page.tsx': null,
  'not-found.tsx': null,
  'globals.css': null,
  // The files Next.js makes an address from (its metadata files).
  'robots.ts': '/robots.txt',
  'sitemap.ts': '/sitemap.xml',
  'manifest.ts': '/manifest.webmanifest',
  'icon.svg': '/icon.svg',
  'favicon.ico': '/favicon.ico',
};
