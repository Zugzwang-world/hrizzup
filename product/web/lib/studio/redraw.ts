import { parseCookieHeader } from '@supabase/ssr';
import { originFor } from './embed.ts';
import { addressesOf } from './public.ts';
import type { Studio } from './server.ts';

/**
 * Draws a public page anew as soon as its copies are cleared, by asking for its addresses before any visitor does.
 *
 * A copy that is cleared by tag still lies at Vercel until somebody asks for the page. That first visitor waits for the new one, and
 * whoever comes in the same moment is handed the old copy once more (`x-vercel-cache: STALE`), however long ago it was cleared
 * (measured on 28 December 2026: docs/design/studio-links.md, section 5). With the site itself as the first visitor, that moment lies
 * within the three seconds a change may take, and what is hidden is in no copy after it.
 */
export async function drawAnew(
  from: Pick<Studio, 'store' | 'shelf'>,
  headers: Headers,
  before: readonly string[],
  names: readonly string[],
  { env = process.env as Env, ask = fetch as Ask } = {},
): Promise<void> {
  if (!env.VERCEL) return;
  const host = headers.get('host');
  const origin = originFor(host, env);
  try {
    const now = await Promise.all(names.map((name) => addressesOf(from, name)));
    // Every address of a page has its text beside it (`/mali.md`).
    const paths = [...new Set([...before, ...now.flat()])].flatMap((path) => [path, `${path}.md`]);
    // Vercel asks for a login before a preview or staging: whoever makes the change has one, and it goes to the same address only.
    const pass = parseCookieHeader(headers.get('cookie') ?? '').find(({ name }) => name === PASS);
    const isSameHost = origin === `https://${host}`;
    const sent: Record<string, string> =
      pass?.value && isSameHost ? { cookie: `${PASS}=${pass.value}` } : {};
    let missed = 0;
    for (let at = 0; at < paths.length; at += AT_ONCE) {
      const some = paths.slice(at, at + AT_ONCE);
      const drawn = await Promise.all(some.map((path) => isDrawn(ask, `${origin}${path}`, sent)));
      missed += drawn.filter((one) => !one).length;
    }
    if (missed > 0) console.error(`studio: ${missed} of ${paths.length} copies not drawn anew`);
  } catch {
    // The copies are cleared all the same: the next visitor draws them.
    console.error('studio: a page was not drawn anew');
  }
}

type Env = Readonly<Record<string, string | undefined>>;
type Ask = (url: string, init: RequestInit) => Promise<Response>;

/** Vercel's own cookie for whoever may see a preview or staging. */
const PASS = '_vercel_jwt';
const AT_ONCE = 6;
const DRAWS_WITHIN_MS = 10_000;

/** Whether the edge answered with a page or with its "not found". A login or a bot check in between has no word on the copy. */
async function isDrawn(ask: Ask, url: string, headers: Record<string, string>): Promise<boolean> {
  try {
    const signal = AbortSignal.timeout(DRAWS_WITHIN_MS);
    const got = await ask(url, { headers, redirect: 'manual', cache: 'no-store', signal });
    await got.arrayBuffer();
    return got.headers.has('x-vercel-cache') && (got.status === 200 || got.status === 404);
  } catch {
    return false;
  }
}
