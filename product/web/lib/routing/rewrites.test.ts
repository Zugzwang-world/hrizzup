import { buildCustomRoute } from 'next/dist/lib/build-custom-route.js';
import { modifyRouteRegex } from 'next/dist/lib/redirect-status.js';
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match.js';
import { describe, expect, it } from 'vitest';
import config from '../../next.config.ts';
import { NO_SUCH_PAGE } from './no-such-page.ts';
import { identityRewrites, NOT_A_USERNAME } from './rewrites.ts';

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
  it('is the one the rewrites are written from, and both sources use it', () => {
    expect(rewrites.map((rewrite) => rewrite.source)).toEqual([
      `/:name(${NOT_A_USERNAME})`,
      `/:name(${NOT_A_USERNAME})/:link`,
    ]);
  });

  it("is the website's configuration, with an expiry of an hour", () => {
    expect(config.expireTime).toBe(3600);
    return expect(config.rewrites?.()).resolves.toEqual({
      beforeFiles: [],
      afterFiles: identityRewrites(),
      fallback: [],
    });
  });
});
