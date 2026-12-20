import { buildCustomRoute } from 'next/dist/lib/build-custom-route.js';
import { modifyRouteRegex } from 'next/dist/lib/redirect-status.js';
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match.js';
import { describe, expect, it } from 'vitest';
import config from '../../next.config.ts';
import { NO_SUCH_PAGE } from './no-such-page.ts';
import { afterFilesRewrites, identityRewrites, NOT_A_USERNAME } from './rewrites.ts';

/**
 * Which addresses go to the site's "not found" page and which reach an identity page (docs/design/pages.md, section 3.3 and T6),
 * matched through Next.js's own code and never a hand-made RegExp, the two ways it is matched:
 *
 * - `next start`'s router: `getPathMatch(source, { strict: true, removeUnnamedParams: true, sensitive: false, regexModifier })`, with
 *   `modifyRouteRegex` as its modifier (`next/dist/server/lib/router-utils/filesystem.js`);
 * - the routes manifest Vercel builds from: the regex `buildCustomRoute('rewrite', …)` writes (`next/dist/build/generate-routes-manifest.js`),
 *   which the manifest says is matched without regard to case (`caseSensitive: false`).
 *
 * Both ignore case and allow a trailing slash, and the two must agree on every address below.
 *
 * The sources name no parameter (docs/design/pages-preview.md, section A): Vercel's build appends every named source parameter to a
 * rewrite's destination as a query, which it sends back as `x-nextjs-rewritten-query`, and the console's answer to a stranger
 * has none. `the pattern` below proves every key is a number. The one hand-over rewrite, first in `afterFiles`, gives the proxy's
 * target the route header an unknown address gets.
 */

const rewrites = identityRewrites();

/** Whether `next start`'s router sends the address to `NO_SUCH_PAGE`. */
function routerRewrites(path: string): boolean {
  return rewrites.some(
    (rewrite) =>
      getPathMatch(rewrite.source, {
        strict: true,
        removeUnnamedParams: true,
        sensitive: false,
        regexModifier: (regex) => modifyRouteRegex(regex),
      })(path) !== false,
  );
}

/** Whether the manifest's regex, read without regard to case as the manifest says, sends the address to `NO_SUCH_PAGE`. */
function manifestRewrites(path: string): boolean {
  return rewrites.some((rewrite) => {
    const route = buildCustomRoute('rewrite', { ...rewrite });
    return new RegExp(route.regex, 'i').test(path);
  });
}

/** The names that are usernames' shapes, with a letter somewhere, in the case they are written. */
const USERNAMES = [
  'pim',
  'Pim',
  'PIM',
  'roundabout_radio',
  'Roundabout_Radio',
  'elements_250',
  'a1b',
  'abc',
  'a_b',
  '1a2',
  `a${'b'.repeat(28)}c`,
  'api',
  'nobody',
];

/** What can't be a username's name: a dot, a hyphen, `__`, two characters, 31, a percent sign, no letter, an end that is `_`. */
const NOT_USERNAMES = [
  'a.b',
  'A.B',
  'wp-login.php',
  '.env',
  '.git',
  'llms.txt',
  'sign-in-test',
  'ab',
  'a',
  'a__b',
  '123',
  '1_2',
  `a${'b'.repeat(29)}c`,
  'a%20b',
  'a%C3%A9b',
  '_ab',
  'ab_',
  '_nextfile',
  '_vercelish',
  'this-page-does-not-exist',
];

const LINKS = ['repairs', 'Repairs', 'a', 'no-such-view', 'bad.link', 'Bad_Link'];

const withSlash = (path: string) => `${path}/`;

describe('the addresses that can be a username are left to the identity pages', () => {
  for (const name of USERNAMES) {
    for (const path of [
      `/${name}`,
      `/${name}/`,
      `/${name}/repairs`,
      `/${name}/Repairs/`,
      `/${name}/bad.link`,
    ]) {
      it(`${path} is not rewritten`, () => {
        expect(routerRewrites(path), 'next start').toBe(false);
        expect(manifestRewrites(path), "Vercel's routes manifest").toBe(false);
      });
    }
  }
});

describe('every other address goes to the site\'s "not found" page', () => {
  for (const name of NOT_USERNAMES) {
    const paths = [`/${name}`, `/${name}/`];
    for (const link of LINKS) paths.push(`/${name}/${link}`, withSlash(`/${name}/${link}`));
    for (const path of paths) {
      it(`${path} is rewritten`, () => {
        expect(routerRewrites(path), 'next start').toBe(true);
        expect(manifestRewrites(path), "Vercel's routes manifest").toBe(true);
      });
    }
  }

  it('sends them to the one address that is no page', () => {
    expect(rewrites.map((rewrite) => rewrite.destination)).toEqual([NO_SUCH_PAGE, NO_SUCH_PAGE]);
  });
});

describe("Next.js's and Vercel's own prefixes are never rewritten, in any letter case", () => {
  const prefixes = ['_next', '_Next', '_NEXT', '_vercel', '_VERCEL'];
  for (const prefix of prefixes) {
    for (const path of [`/${prefix}`, `/${prefix}/`, `/${prefix}/static`, `/${prefix}/Image`]) {
      it(`${path} is not rewritten`, () => {
        expect(routerRewrites(path), 'next start').toBe(false);
        expect(manifestRewrites(path), "Vercel's routes manifest").toBe(false);
      });
    }
  }

  it('rewrites a name that only begins like a prefix', () => {
    // `_nextfile` begins like Next.js's prefix without being it: it can't be a username either, so it is rewritten.
    expect(routerRewrites('/_nextfile')).toBe(true);
    expect(manifestRewrites('/_nextfile')).toBe(true);
  });
});

describe('three or more parts are never rewritten: no identity route answers them either', () => {
  for (const path of [
    '/a.b/x/y',
    '/pim/repairs/more',
    '/_/no-such/page',
    '/wp-content/uploads/a.php',
  ]) {
    it(`${path} is left as it is`, () => {
      expect(routerRewrites(path), 'next start').toBe(false);
      expect(manifestRewrites(path), "Vercel's routes manifest").toBe(false);
    });
  }
});

describe('the pattern', () => {
  it('is the one the rewrites are written from, and both sources use it, with no parameter named', () => {
    expect(rewrites.map((rewrite) => rewrite.source)).toEqual([
      `/(${NOT_A_USERNAME})`,
      `/(${NOT_A_USERNAME})/([^/]+)`,
    ]);
  });

  it('names no parameter: every key Next.js reads from a source is a number, so Vercel appends no query', () => {
    // A stranger's one-part address and two-part address, matched with the unnamed parameters kept.
    const keysOf = (source: string, path: string): string[] => {
      const matched = getPathMatch(source, { strict: true, sensitive: false })(path);
      expect(matched, `${source} matches ${path}`).not.toBe(false);
      return Object.keys(matched as Record<string, unknown>);
    };
    expect(keysOf(rewrites[0]?.source ?? '', '/wp-login.php')).toEqual(['0']);
    expect(keysOf(rewrites[1]?.source ?? '', '/wp-login.php/x')).toEqual(['0', '1']);
    // And on every stranger in the file's lists, whichever rewrite takes it: no key is a name.
    for (const name of NOT_USERNAMES) {
      for (const [index, path] of [`/${name}`, `/${name}/repairs`].entries()) {
        const source = rewrites[index]?.source ?? '';
        for (const key of keysOf(source, path))
          expect(key, `${source} at ${path}`).toMatch(/^\d+$/);
      }
    }
  });

  it('sends every address to exactly NO_SUCH_PAGE, with no query', () => {
    for (const rewrite of afterFilesRewrites()) {
      expect(rewrite.destination).toBe(NO_SUCH_PAGE);
      expect(rewrite.destination).not.toContain('?');
    }
  });
});

describe("the website's configuration", () => {
  it('has an expiry of an hour, and its `afterFiles` are the hand-over then the identity rewrites', async () => {
    expect(config.expireTime).toBe(3600);
    await expect(config.rewrites?.()).resolves.toEqual({
      beforeFiles: [],
      afterFiles: afterFilesRewrites(),
      fallback: [],
    });
    expect(afterFilesRewrites()).toEqual([
      { source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE },
      ...identityRewrites(),
    ]);
  });

  it('puts the hand-over first, so every path meets one rewrite', () => {
    const [handOver, ...rest] = afterFilesRewrites();
    expect(handOver).toEqual({ source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE });
    expect(rest).toEqual(identityRewrites());
  });

  it("hands over NO_SUCH_PAGE, in any letter case, and nothing in this file's lists", () => {
    const handOver = afterFilesRewrites()[0] as { source: string; destination: string };
    const viaRouter = (path: string) =>
      getPathMatch(handOver.source, {
        strict: true,
        removeUnnamedParams: true,
        sensitive: false,
        regexModifier: (regex) => modifyRouteRegex(regex),
      })(path) !== false;
    const viaManifest = (path: string) =>
      new RegExp(buildCustomRoute('rewrite', { ...handOver }).regex, 'i').test(path);
    for (const path of [NO_SUCH_PAGE, `${NO_SUCH_PAGE}/`, NO_SUCH_PAGE.toUpperCase()]) {
      expect(viaRouter(path), `next start: ${path}`).toBe(true);
      expect(viaManifest(path), `Vercel's routes manifest: ${path}`).toBe(true);
    }
    const addresses = [
      ...USERNAMES.flatMap((name) => [`/${name}`, `/${name}/repairs`]),
      ...NOT_USERNAMES.flatMap((name) => [`/${name}`, `/${name}/repairs`]),
      '/a.b/x/y',
      '/pim/repairs/more',
      '/wp-content/uploads/a.php',
      '/_/no-such',
      '/_/no-such/page/more',
    ];
    for (const path of addresses) {
      expect(viaRouter(path), `next start: ${path}`).toBe(false);
      expect(viaManifest(path), `Vercel's routes manifest: ${path}`).toBe(false);
    }
  });

  it('is not matched by an identity rewrite: NO_SUCH_PAGE has three parts', () => {
    expect(routerRewrites(NO_SUCH_PAGE)).toBe(false);
    expect(manifestRewrites(NO_SUCH_PAGE)).toBe(false);
  });
});
