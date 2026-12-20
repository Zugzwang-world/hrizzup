import { OpenAPIHandler } from '@orpc/openapi/fetch';
import { ResponseHeadersPlugin } from '@orpc/server/plugins';
import { SHARED_CACHE_HEADERS } from '@/lib/api/caching.ts';
import { consoleAdmin, isConsoleAddress } from '@/lib/api/console.ts';
import { crossSiteWrite } from '@/lib/api/cross-site.ts';
import { isReachable, reachable } from '@/lib/api/reachable.ts';
import { router } from '@/lib/api/router.ts';
import { identityEnabled, socialEnabled } from '@/lib/env.ts';

/**
 * The typed API, served at /api/v1 (PLAN.md step 1.5c): every call in the contract
 * (product/packages/api), by its own address, on Node in Mumbai (bom1, product/web/vercel.json).
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * What the API serves, by the router it is given. A call that isn't live yet (`live: false`) is left
 * out of it, and where social is off (production, until launch) so is every social call, and where
 * identity is off (production too) every identity call: such an address is then unmatched, and falls
 * to `noSuchCall()` below, the one answer for an address the API doesn't have, before oRPC reads a body
 * or checks an input. So a call not built, or not on, is told from an address that was never there by
 * nothing at all: no status, header or byte differs. Which handler is used is chosen when the request
 * comes, as the other switches here are; the two that can differ (the two switches are one setting
 * today) are made once each, the first time they are asked for.
 */
const handlers = new Map<string, OpenAPIHandler<Record<never, never>>>();

function handlerFor(socialIsOn: boolean, identityIsOn: boolean) {
  const key = `${socialIsOn}:${identityIsOn}`;
  let made = handlers.get(key);
  if (!made) {
    made = new OpenAPIHandler(
      reachable(router, (path, call) => isReachable(path, call, socialIsOn, identityIsOn)),
      { plugins: [new ResponseHeadersPlugin()] },
    );
    handlers.set(key, made);
  }
  return made;
}

// The two combinations that happen today, ready before the first request.
handlerFor(true, true);
handlerFor(false, false);

/**
 * What the API answers for an address it doesn't have (a call not live yet, or one of social's or identity's where
 * they are off, is one), and to anyone but an admin for every one of the console's addresses:
 * one answer, built in one place, so none can be told apart from another by its body or its headers.
 * Its fields are in oRPC's own order, as its errors write them.
 */
function noSuchCall(): Response {
  return Response.json(
    { defined: false, code: 'NOT_FOUND', status: 404, message: 'No such call' },
    { status: 404, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } },
  );
}

/** What a cross-site write gets: refused, never kept. */
function crossSite(): Response {
  return Response.json(
    { defined: false, code: 'FORBIDDEN', status: 403, message: 'A write must come from this site' },
    { status: 403, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } },
  );
}

async function handle(request: Request): Promise<Response> {
  // Every call has exactly one address. An address with an empty part (`//`) would still reach a
  // call, past the firewall's rules for its path (the 5-a-minute limit on calls that send email),
  // so it is an address the API doesn't have.
  if (new URL(request.url).pathname.includes('//')) return noSuchCall();
  if (crossSiteWrite(request)) return crossSite();
  // The console's calls: anyone but an admin is turned away before the request is read
  // at all (oRPC decodes a body before any middleware runs, and a body that doesn't decode would
  // answer differently), with exactly the answer for an address the API doesn't have.
  const admin = isConsoleAddress(request.url) ? await consoleAdmin(request.headers) : undefined;
  if (admin === null) return noSuchCall();
  const handler = handlerFor(socialEnabled(), identityEnabled());
  const { matched, response } = await handler.handle(request, {
    prefix: '/api/v1',
    context: {
      headers: request.headers,
      url: request.url,
      ...(admin ? { consoleAdmin: admin } : {}),
    },
  });
  if (!matched) return noSuchCall();
  const headers = new Headers(response.headers);
  // An error (a refused input, nobody signed in, a failure) is never kept by anyone; nor is any
  // answer whose call didn't ask to be.
  if (!response.ok) {
    for (const name of SHARED_CACHE_HEADERS) headers.delete(name);
    headers.set('Cache-Control', 'private, no-store');
  } else if (!headers.has('Cache-Control')) {
    headers.set('Cache-Control', 'private, no-store');
  }
  headers.set('X-Robots-Tag', 'noindex');
  return new Response(response.body, { status: response.status, headers });
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
