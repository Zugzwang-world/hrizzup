import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Every address of the site is either one the byte check asks (`every-byte.ts`), for each link and each room, or named here as one
 * that never shows a person's page. A new route therefore fails this test until somebody has said which of the two it is.
 */
const ASKED = [
  '[username]/[link]/page.tsx',
  '[username]/page.tsx',
  '[username]/text/[link]/route.ts',
  '[username]/text/route.ts',
  'api/studio/[name]/route.ts',
  'api/v1/[[...rest]]/route.ts',
  'api/v1/mcp/route.ts',
  'link/[code]/[word]/page.tsx',
  'link/[code]/page.tsx',
  'llms-full.txt/route.ts',
];

const NEVER = {
  'An element of the shelf, or a file by an id nobody can guess: neither says whose it is': [
    'api/v1/shelf/route.ts',
    'embed/[...at]/route.ts',
    'files/[id]/[size]/route.ts',
  ],
  'Takes a file from its owner and answers only its id': ['api/studio/put/[file]/route.ts'],
  'The door for a person’s own AI: shut without the code their owner gave it and their yes': [
    'api/v1/connect/route.ts',
  ],
  'Hrizzup’s own words, the same for everybody, and our made-up example pages': [
    '(front)/home/[page]/[link]/page.tsx',
    '(front)/home/[page]/page.tsx',
    '(front)/home/page.tsx',
    '(front)/sandbox/ui/page.tsx',
    '(front)/start/[way]/page.tsx',
    '(front)/start/page.tsx',
    'api/health/route.ts',
    'api/v1/openapi.json/route.ts',
    'connect/page.tsx',
    'docs/[guide]/page.tsx',
    'docs/calls/[id]/page.tsx',
    'docs/page.tsx',
    'files/example/[name]/route.ts',
    'icon.svg',
    'llms.txt/route.ts',
    'market/[kind]/[slug]/page.tsx',
    'market/page.tsx',
    'page.tsx',
    'print/[what]/page.tsx',
    'print/page.tsx',
    'privacy/page.tsx',
    'robots.ts',
    'sandbox/elements/[category]/[slug]/[version]/page.tsx',
    'sandbox/elements/page.tsx',
    'sandbox/remix/page.tsx',
    'skill.md/route.ts',
    'studio/try/[which]/page.tsx',
    'studio/try/page.tsx',
    'studio/try/sheet/page.tsx',
    'terms/page.tsx',
  ],
  'Signing in, and what only the person signed in sees of themselves': [
    'auth/app/bot-check/page.tsx',
    'auth/callback/route.ts',
    'auth/code/cancel/route.ts',
    'auth/code/verify/route.ts',
    'auth/email/code/route.ts',
    'auth/google/route.ts',
    'auth/relay/route.ts',
    'auth/sign-out/route.ts',
    'sandbox/keys/page.tsx',
    'sandbox/social/claim/[token]/page.tsx',
    'sandbox/social/me/page.tsx',
    'sign-in-test/page.tsx',
  ],
  'The studio, where everybody works on what is theirs: it asks the calls, which refuse everybody else':
    [
      'market/give/page.tsx',
      'studio/ai/page.tsx',
      'studio/code/page.tsx',
      'studio/give/page.tsx',
      'studio/links/page.tsx',
      'studio/messages/page.tsx',
      'studio/page.tsx',
      'studio/pages/page.tsx',
      'studio/print/page.tsx',
      'studio/publish/page.tsx',
    ],
  'Hrizzup’s own people only, and nothing of the studio in it': [
    'console/brain/page.tsx',
    'console/page.tsx',
    'console/social/agents/page.tsx',
    'console/social/invites/page.tsx',
  ],
};

/** The files Next.js makes an address of: pages, routes, and the pictures and lists it knows by their names. */
const ANSWERS =
  /(?:^|\/)(?:(?:page|route|robots|sitemap|manifest)\.[jt]sx?|(?:opengraph-image|twitter-image|icon|apple-icon|favicon)\d*\.\w+|[^/]+\.(?:webmanifest|xml|txt))$/;

describe('every address of the site', () => {
  const app = path.join(import.meta.dirname, '../../app');
  const routes = readdirSync(app, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((file) => path.relative(app, path.join(file.parentPath, file.name)))
    .map((file) => file.split(path.sep).join('/'))
    .filter((file) => ANSWERS.test(file))
    .sort();

  it('is asked by the byte check, or never shows a page of a person', () => {
    expect([...ASKED, ...Object.values(NEVER).flat()].sort()).toEqual(routes);
  });
});
