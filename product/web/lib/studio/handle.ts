import { createHash, randomBytes } from 'node:crypto';
import { parseCookieHeader } from '@supabase/ssr';
import type { z } from 'zod';
import { signedIn } from '@/lib/api/context.ts';
import { crossSiteWrite } from '@/lib/api/cross-site.ts';
import { isAdmin } from '@/lib/api/is-admin.ts';
import { database } from '@/lib/db.ts';
import { siteOrigin, studioEnabled } from '@/lib/env.ts';
import { visitor } from './allow.ts';
import type { Context, May } from './calls/define.ts';
import { calls } from './calls/index.ts';
import { drawAnew } from './redraw.ts';
import { isNotHere, isNotYours, Refusal } from './refusal.ts';
import { type Studio, studio } from './server.ts';
import type { Me } from './store.ts';

/** Holds one random secret for each browser, which owns every draft that browser makes. The store only ever sees its hash. */
export const DRAFT_COOKIE = 'hz_draft';
const DRAFT_DAYS = 14;
const BODY_BYTES = 1024 * 1024;

type AnyCall = {
  in: z.ZodType;
  out: z.ZodType;
  may: May;
  asksFirst?: true;
  run(context: Context, input: unknown): Promise<unknown>;
};

const NEVER_KEPT = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
const answer = (body: unknown, status = 200, cookie?: string): Response =>
  Response.json(body, {
    status,
    headers: { ...NEVER_KEPT, ...(cookie ? { 'Set-Cookie': cookie } : {}) },
  });
const no = ({ why, says }: Pick<Refusal, 'why' | 'says'>, status = 200, cookie?: string) =>
  answer({ ok: false, why, says }, status, cookie);

/** The answer for everything that isn't there, and for all of it on production. */
export const notFound = (): Response => no({ why: 'not-here', says: 'Not found' }, 404);

export const hashOf = (secret: string): string => createHash('sha256').update(secret).digest('hex');

const cookieOf = (headers: Headers, name: string): string | undefined =>
  parseCookieHeader(headers.get('cookie') ?? '').find((one) => one.name === name)?.value;

/** Who asks: this browser's secret, and the account it is signed in with. */
export async function meOf(
  headers: Headers,
  { isStandIn }: Pick<Studio, 'isStandIn'>,
): Promise<Me> {
  const held = cookieOf(headers, DRAFT_COOKIE);
  const secret = held && /^[\w-]{20,100}$/.test(held) ? hashOf(held) : null;
  const account = (await signedIn(headers))?.id ?? null;
  if (account !== null || !isStandIn) return { secret, account };
  // Without sign-in on this machine, each browser is an account of its own; the cookie `hz_account` names another, or `none`.
  const played = cookieOf(headers, 'hz_account');
  if (played !== undefined)
    return { secret, account: played === 'none' ? null : `played ${played}` };
  return { secret, account: secret && `browser ${secret}` };
}

/** What a call works with, for whoever asks with these headers. */
export const contextOf = (set: Studio, headers: Headers, me: Me, own: Context['own']): Context => ({
  ...set,
  me,
  own,
  clear: (purge, before) => set.clear(purge, () => drawAnew(set, headers, before, purge.names)),
  origin: siteOrigin(),
  from: visitor(headers),
});

/**
 * `POST /api/studio/<name>`: one call of the builder. On production it answers "not found" before anything is read. A write from
 * another site is refused, a body holds at most 1 MB, and no answer is ever kept. What a person did wrong or can't do is a 200 with
 * `ok: false` and a plain line, since it is an answer like any other; only what no page of ours sends gets another status.
 */
export async function handle(
  request: Request,
  name: string,
  given?: Studio | null,
): Promise<Response> {
  if (!studioEnabled()) return notFound();
  const found = Object.hasOwn(calls, name)
    ? (calls as unknown as { [name: string]: AnyCall })[name]
    : undefined;
  if (!found) return notFound();
  if (crossSiteWrite(request)) {
    return no({ why: 'not-yours', says: 'This came from another site.' }, 403);
  }
  const body = await readBody(request);
  if (body === 'too-big') return no({ why: 'full', says: 'That is too much at once.' }, 413);
  if (body === 'broken') return no({ why: 'shape', says: "This can't be read." }, 400);
  const set = given === undefined ? studio() : given;
  if (!set) return no(isNotHere());

  let cookie: string | undefined;
  try {
    const me = await meOf(request.headers, set);
    const context = contextOf(set, request.headers, me, () => {
      const secret = cookieOf(request.headers, DRAFT_COOKIE);
      const kept = me.secret !== null && secret ? secret : randomBytes(32).toString('base64url');
      cookie = draftCookie(kept);
      return hashOf(kept);
    });
    const input = found.in.safeParse(body);
    if (!input.success) return no({ why: 'shape', says: sayWhere(input.error.issues[0]) });
    await mayCall(found, context, input.data);
    const out = await found.run(context, input.data);
    // A wrong answer is a mistake of ours: found here in development, never by a visitor.
    if (process.env.NODE_ENV !== 'production') found.out.parse(out);
    return answer({ ok: true, ...(out as object) }, 200, cookie);
  } catch (error) {
    if (error instanceof Refusal) return no(error, 200, cookie);
    // The kind of error and the call, never what somebody wrote.
    console.error(`studio: ${name} failed: ${error instanceof Error ? error.name : 'unknown'}`);
    if (process.env.NODE_ENV === 'development') console.error(error);
    return no(
      { why: 'broken', says: "That didn't work. Your page is fine. Try again." },
      200,
      cookie,
    );
  }
}

const sayWhere = (issue: { path: PropertyKey[] } | undefined): string => {
  const at = issue?.path.map(String).join('/');
  return at ? `This can't be read: ${at}.` : "This can't be read.";
};

async function mayCall({ may, asksFirst }: AnyCall, context: Context, input: unknown) {
  if (may === 'anybody') return;
  const { me, store } = context;
  if (may !== 'owner' && me.account === null) {
    throw new Refusal('sign-in', 'Sign in first. What you made stays here.');
  }
  if (may === 'admin') {
    const pool = database();
    if (!pool || !(await isAdmin(pool, me.account as string))) throw isNotYours();
  }
  if (!asksFirst && (may === 'owner' || may === 'signed-in-owner')) {
    await store.pages.owns(me, (input as { id: string }).id);
  }
}

const draftCookie = (secret: string): string => {
  const secure = process.env.VERCEL ? '; Secure' : '';
  return `${DRAFT_COOKIE}=${secret}; Path=/; Max-Age=${DRAFT_DAYS * 24 * 60 * 60}; HttpOnly; SameSite=Lax${secure}`;
};

/** The body as JSON, never holding more than a call may send, whatever its length says. */
async function readBody(request: Request): Promise<unknown | 'too-big' | 'broken'> {
  const bytes = await readAtMost(request, BODY_BYTES);
  if (bytes === null) return 'too-big';
  try {
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return 'broken';
  }
}

/** The bytes of a request, or null when there are more than `most`. */
export async function readAtMost(request: Request, most: number): Promise<Uint8Array | null> {
  if (Number(request.headers.get('content-length') ?? 0) > most) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > most) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
