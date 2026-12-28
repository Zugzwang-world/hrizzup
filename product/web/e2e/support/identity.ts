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
  /** `x-vercel-id`: which of Vercel's regions and machines answered; undefined off Vercel. */
  id: string | undefined;
  /** `age`: the seconds the copy had lived, when the edge sent one. */
  age: string | undefined;
  text: string;
};

/** A read's edge headers, as one line for a report: the cache's word, the machine's ID and the copy's age. */
export const describeRead = (read: Pick<Read, 'cache' | 'id' | 'age'>): string =>
  `${read.cache ?? 'no x-vercel-cache'}, ${read.id ?? 'no x-vercel-id'}, age ${read.age ?? 'none'}`;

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

/** The longest the first read showing a write's new content may wait to be sent (R1). */
export const FIRST_NEW_WITHIN_MS = 1500;

/**
 * From this long after a write's answer, on the edge, no read may show the old content (R2). Three seconds in place of two is the
 * founder's decision of 28 December 2026 (docs/design/pages-t19.md, section 6).
 */
export const SETTLED_FROM_MS = 3000;

/**
 * Reads that follow a write, judged by section 12's rules. The reads were sent one at a time, each 250 ms after the one before
 * was sent (or as soon as that one had answered), from the moment the write answered until 6,000 ms after it. Reads may show the
 * old content until the purge reaches the edge, so nothing is asked of them until one shows the new. Vercel's purge is documented
 * to reach every cache within 300 ms, not at once, and one read can meet a copy the delete has reached and the next one a copy it
 * hasn't (docs/design/pages-preview.md, section C.1). So:
 *
 * - **R1:** the first read showing the new content was sent within `FIRST_NEW_WITHIN_MS` (1,500 ms) of the answer and, where there
 *   is an edge, said `REVALIDATED` or `MISS`: a render after a delete (`REVALIDATED` is what Vercel documents for the first
 *   request after a tag's deletion), never a copy it kept (`HIT`) or refreshed in the background (`STALE`).
 * - **R2:** on the edge, every read sent `SETTLED_FROM_MS` (3,000 ms) or more after the answer, up to 6,000 ms (past the second
 *   purge, at 5 seconds), shows the new content. Off the edge there is no purge to wait for, so every read after the first new
 *   one shows it, whatever the time.
 * - **R3:** every read on the edge that shows the old content after a new one, and was sent before `SETTLED_FROM_MS`, is no
 *   problem and is never dropped: it is returned in `flipBacks`, for the test to report with its cache, ID and age.
 *
 * Returns the problems, as lines for a failure's message, the first new read's delay for the test's output, and the flip-backs.
 */
export function judgeReads(
  reads: readonly Read[],
  isNew: (read: Read) => boolean,
  onEdge: boolean,
): { problems: string[]; firstNewMs: number | null; flipBacks: Read[] } {
  const problems: string[] = [];
  const flipBacks: Read[] = [];
  const first = reads.findIndex(isNew);
  if (first === -1) {
    problems.push(`none of ${reads.length} reads ever showed the new content`);
    return { problems, firstNewMs: null, flipBacks };
  }
  const read = reads[first] as Read;
  if (read.sentAt > FIRST_NEW_WITHIN_MS) {
    problems.push(
      `the first read showing the new content was sent ${read.sentAt} ms after the write, not within ${FIRST_NEW_WITHIN_MS}`,
    );
  }
  if (onEdge && read.cache !== 'REVALIDATED' && read.cache !== 'MISS') {
    problems.push(
      `the first read showing the new content said x-vercel-cache: ${read.cache ?? 'nothing'}, not REVALIDATED or MISS`,
    );
  }
  for (const later of reads.slice(first + 1)) {
    if (isNew(later)) continue;
    if (!onEdge) {
      problems.push(
        `a read sent ${later.sentAt} ms after the write showed the old content after one had shown the new (${describeRead(later)})`,
      );
    } else if (later.sentAt >= SETTLED_FROM_MS) {
      problems.push(
        `a read sent ${later.sentAt} ms after the write showed the old content, ${SETTLED_FROM_MS} ms or more after it (${describeRead(later)})`,
      );
    } else {
      flipBacks.push(later);
    }
  }
  return { problems, firstNewMs: read.sentAt, flipBacks };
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
