import type { MediaRead } from '@/lib/social/media/storage.ts';

/**
 * How `/embed` and `/files` answer (docs/design/embed.md, rule 8). An address there never changes what it holds, so a browser keeps it
 * for a year (a page of an element, for an hour). Any page may read it, in pieces too: a sealed frame has no origin of its own, and an iPhone plays no sound without pieces.
 */

export const SEALED = "default-src 'none'; sandbox";
const YEAR = 'max-age=31536000';
/** A page of an element carries its policy with it, and a tighter one must reach everybody soon. The edge begins empty with every deployment. */
const PAGE = 'public, max-age=3600, stale-while-revalidate=86400';
/** The most the edge keeps of one answer. */
const EDGE_BYTES = 10 * 1024 * 1024;

const ALWAYS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Range',
  'Access-Control-Expose-Headers': 'Content-Range, Content-Length',
  'Cross-Origin-Resource-Policy': 'cross-origin',
  'Accept-Ranges': 'bytes',
};

export type Sending = {
  type: string;
  /** Clears the edge's copies of it. */
  tag: string;
  /** `SEALED`, unless it is a page of an element, which has its own. */
  policy?: string;
};

/**
 * A whole file or a piece of it. The edge keeps whole ones, by their tag. Sounds and films it doesn't keep yet: from a whole copy it
 * might answer a piece wrongly, and an iPhone would stay silent (tried on staging first: test 8 of the design).
 */
export function sendFile(
  read: Omit<MediaRead, 'type'>,
  { type, tag, policy = SEALED }: Sending,
): Response {
  const headers = new Headers({ ...ALWAYS, 'Content-Security-Policy': policy });
  if (read.range !== undefined) headers.set('Content-Range', read.range);
  if (read.status === 416) {
    headers.set('Cache-Control', 'no-store');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Type', type);
  // Next.js takes this one away on the way out, so what a browser counts by is `Content-Range`.
  headers.set('Content-Length', String(read.length));
  if (read.status === 206) {
    headers.set('Cache-Control', `public, ${YEAR}, immutable, no-transform`);
    return new Response(read.body, { status: 206, headers });
  }
  headers.set('Cache-Control', policy === SEALED ? `public, ${YEAR}, immutable` : PAGE);
  if (read.length <= EDGE_BYTES && !/^(audio|video)\//.test(type)) {
    headers.set('Vercel-CDN-Cache-Control', YEAR);
    headers.set('Vercel-Cache-Tag', tag);
  }
  return new Response(read.body, { status: 200, headers });
}

/** Nothing here, or nobody can say right now: never kept, so the next try asks again. */
export const noFile = (status: 404 | 503 = 404): Response =>
  new Response(null, {
    status,
    headers: { ...ALWAYS, 'Content-Security-Policy': SEALED, 'Cache-Control': 'no-store' },
  });

/** The answer to a browser that asks first whether it may read. */
export const mayRead = (): Response =>
  new Response(null, {
    status: 204,
    headers: {
      ...ALWAYS,
      'Access-Control-Allow-Methods': 'GET, HEAD',
      'Access-Control-Max-Age': '86400',
    },
  });
