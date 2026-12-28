import { reservedNames } from '@hrizzup/core';
import { buildCustomRoute } from 'next/dist/lib/build-custom-route.js';
import { modifyRouteRegex } from 'next/dist/lib/redirect-status.js';
import { getPathMatch } from 'next/dist/shared/lib/router/utils/path-match.js';
import { describe, expect, it } from 'vitest';
import config from '../../next.config.ts';
import { NO_SUCH_PAGE } from './no-such-page.ts';
import {
  afterFilesRewrites,
  frontRewrites,
  identityRewrites,
  NOT_A_USERNAME,
  RESERVED,
  textRewrites,
} from './rewrites.ts';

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
    expect(rewrites.map((rewrite) => rewrite.destination)).toEqual([
      NO_SUCH_PAGE,
      NO_SUCH_PAGE,
      NO_SUCH_PAGE,
    ]);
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
      `/(${NOT_A_USERNAME})/text/([^/]+)`,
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
    expect(keysOf(rewrites[2]?.source ?? '', '/wp-login.php/text/x')).toEqual(['0', '1']);
    // And on every stranger in the file's lists, whichever rewrite takes it: no key is a name.
    for (const name of NOT_USERNAMES) {
      for (const [index, path] of [
        `/${name}`,
        `/${name}/repairs`,
        `/${name}/text/repairs`,
      ].entries()) {
        const source = rewrites[index]?.source ?? '';
        for (const key of keysOf(source, path))
          expect(key, `${source} at ${path}`).toMatch(/^\d+$/);
      }
    }
  });

  it('sends every address of the hand-over and the identity rewrites to exactly NO_SUCH_PAGE, with no query', () => {
    for (const rewrite of [afterFilesRewrites()[0], ...identityRewrites()]) {
      expect(rewrite?.destination).toBe(NO_SUCH_PAGE);
      expect(rewrite?.destination).not.toContain('?');
    }
  });
});

describe("the website's configuration", () => {
  it('has an expiry of an hour, and its `afterFiles` are the hand-over, the text rewrites, then the identity rewrites', async () => {
    expect(config.expireTime).toBe(3600);
    await expect(config.rewrites?.()).resolves.toEqual({
      beforeFiles: frontRewrites('development'),
      afterFiles: afterFilesRewrites(),
      fallback: [],
    });
    expect(afterFilesRewrites()).toEqual([
      { source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE },
      ...textRewrites(),
      ...identityRewrites(),
    ]);
  });

  it('shows the front at `/` everywhere but on production, which keeps its holding page', () => {
    expect(frontRewrites('production')).toEqual([]);
    for (const environment of ['staging', 'preview', 'development'] as const) {
      expect(frontRewrites(environment)).toEqual([{ source: '/', destination: '/home' }]);
    }
  });

  it('puts the hand-over first, so every path meets one rewrite', () => {
    const [handOver, ...rest] = afterFilesRewrites();
    expect(handOver).toEqual({ source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE });
    expect(rest).toEqual([...textRewrites(), ...identityRewrites()]);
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
      '/a.b/text/x',
      '/pim/repairs/more',
      '/pim/text/repairs',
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

/**
 * T35 (docs/design/identity-machine.md, section 13): the two text rewrites, matched through Next.js's own code as the identity
 * rewrites are, in both of its ways: `next start`'s router and the routes manifest Vercel builds from.
 */
describe('the text rewrites', () => {
  const sources = textRewrites();

  /** Where `next start`'s router sends the address, or null when no text rewrite takes it. */
  function routerSends(path: string): string | null {
    for (const rewrite of sources) {
      const params = getPathMatch(rewrite.source, {
        strict: true,
        removeUnnamedParams: true,
        sensitive: false,
        regexModifier: (regex) => modifyRouteRegex(regex),
      })(path);
      if (params !== false) {
        return rewrite.destination.replace(/:(\w+)/g, (_, key: string) =>
          String((params as Record<string, string>)[key]),
        );
      }
    }
    return null;
  }

  /** Where the manifest's regex, read without regard to case, sends it: the groups are the parameters, in the order they are named. */
  function manifestSends(path: string): string | null {
    for (const rewrite of sources) {
      const route = buildCustomRoute('rewrite', { ...rewrite });
      const found = new RegExp(route.regex, 'i').exec(path);
      if (found) {
        const [, name, link] = found;
        return rewrite.destination.replace(':name', name ?? '').replace(':link', link ?? '');
      }
    }
    return null;
  }

  it.each([
    ['/pim.md', '/pim/text'],
    ['/Pim.md', '/Pim/text'],
    ['/PIM.MD', '/PIM/text'],
    ['/pim.md/', '/pim/text'],
    ['/roundabout_radio/repairs.md', '/roundabout_radio/text/repairs'],
    ['/Roundabout_Radio/Repairs.md', '/Roundabout_Radio/text/Repairs'],
    ['/elements_250.md', '/elements_250/text'],
    ['/pim/text.md', '/pim/text/text'],
    ['/skills_x.md', '/skills_x/text'],
  ])('%s goes to %s', (path, destination) => {
    expect(routerSends(path), 'next start').toBe(destination);
    expect(manifestSends(path), "Vercel's routes manifest").toBe(destination);
  });

  it('never takes a reserved name, in any letter case, as the name or as the first part', () => {
    for (const word of reservedNames) {
      for (const shown of [
        word,
        word.toUpperCase(),
        `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`,
      ]) {
        for (const path of [`/${shown}.md`, `/${shown}/repairs.md`, `/${shown}.md/`]) {
          expect(routerSends(path), `next start: ${path}`).toBeNull();
          expect(manifestSends(path), `Vercel's routes manifest: ${path}`).toBeNull();
        }
      }
    }
    // The same names do reach a text rewrite as the second part (a view called `docs` is a view), and a longer name is no reserved word.
    expect(routerSends('/nobodyx.md')).toBe('/nobodyx/text');
    expect(routerSends('/pim/nobody.md')).toBe('/pim/text/nobody');
  });

  it.each([
    '/skill.md',
    '/llms.txt',
    '/llms-full.txt',
    '/a.b.md',
    '/ab.md',
    '/a__b.md',
    '/pim/bad_link.md',
    '/pim/a--b.md',
    '/pim/-a.md',
    '/pim.rsc',
    '/pim.prefetch.rsc',
    '/pim.segments/x',
    '/pim.mdx',
    '/pim.md.md',
    '/pim.txt',
    '/pim/repairs/more.md',
    '/.md',
    '/_next.md',
    '/pim/.md',
    NO_SUCH_PAGE,
  ])('%s is not taken', (path) => {
    expect(routerSends(path), 'next start').toBeNull();
    expect(manifestSends(path), "Vercel's routes manifest").toBeNull();
  });

  it('uses every named parameter in its destination, so Vercel appends nothing to the query', () => {
    for (const rewrite of sources) {
      const named = [...rewrite.source.matchAll(/:(\w+)\(/g)].map((found) => found[1]);
      expect(named.length).toBeGreaterThan(0);
      for (const key of named) expect(rewrite.destination, rewrite.source).toContain(`:${key}`);
      for (const used of rewrite.destination.matchAll(/:(\w+)/g)) {
        expect(named, rewrite.destination).toContain(used[1]);
      }
      expect(rewrite.destination).not.toContain('?');
    }
  });

  it('come after the hand-over and before the identity rewrites, and no text rewrite takes the no-such-page address', () => {
    const all = afterFilesRewrites();
    expect(all.slice(1, 1 + sources.length)).toEqual(sources);
    expect(all.slice(1 + sources.length)).toEqual(identityRewrites());
    expect(routerSends(NO_SUCH_PAGE)).toBeNull();
    expect(manifestSends(NO_SUCH_PAGE)).toBeNull();
  });

  it('are written from the reserved words of @hrizzup/core, each one letters, digits and underscores', () => {
    expect(RESERVED).toBe(reservedNames.join('|'));
    expect(reservedNames.length).toBeGreaterThan(50);
    for (const word of reservedNames) expect(word).toMatch(/^[a-z0-9_]+$/);
    for (const rewrite of sources) expect(rewrite.source).toContain(RESERVED);
  });
});

/**
 * T35, the third identity rewrite (docs/design/identity-machine.md, section 13; docs/design/pages.md, section 3.3): a three-part
 * address whose first part can't be a username, with `text` for its second (`/a.b/text/x`), would reach
 * `app/[username]/text/[link]` as a function and store an untagged ISR 404. It is sent to `NO_SUCH_PAGE`, in both of Next.js's
 * ways of matching, and a real username's `/pim/text/repairs` is left alone. The two-part `/<not-a-username>/text` is the second
 * rewrite's.
 */
describe("a text route's address whose first part can't be a username", () => {
  const third = rewrites[2] as { source: string; destination: string };

  const viaRouter = (path: string): boolean =>
    getPathMatch(third.source, {
      strict: true,
      removeUnnamedParams: true,
      sensitive: false,
      regexModifier: (regex) => modifyRouteRegex(regex),
    })(path) !== false;
  const viaManifest = (path: string): boolean =>
    new RegExp(buildCustomRoute('rewrite', { ...third }).regex, 'i').test(path);

  /** Whether one of the text rewrites takes the address. */
  const textTakes = (path: string): boolean =>
    textRewrites().some(
      (rewrite) =>
        getPathMatch(rewrite.source, {
          strict: true,
          removeUnnamedParams: true,
          sensitive: false,
          regexModifier: (regex) => modifyRouteRegex(regex),
        })(path) !== false,
    );

  it('is the third identity rewrite, to NO_SUCH_PAGE, and names no parameter', () => {
    expect(third.source).toBe(`/(${NOT_A_USERNAME})/text/([^/]+)`);
    expect(third.destination).toBe(NO_SUCH_PAGE);
  });

  it.each([
    '/a.b/text/x',
    '/A.B/text/x',
    '/a.b/Text/x',
    '/a.b/TEXT/X',
    '/a.b/text/x/',
    '/a.b/text/repairs',
    '/wp-login.php/text/repairs',
    '/.env/text/x',
    '/ab/text/x',
    '/a/text/x',
    '/a__b/text/x',
    '/123/text/x',
    '/a%20b/text/x',
    '/_nextfile/text/x',
    '/this-page-does-not-exist/text/x',
  ])('%s is sent to the page that is no page', (path) => {
    expect(viaRouter(path), 'next start').toBe(true);
    expect(viaManifest(path), "Vercel's routes manifest").toBe(true);
  });

  it('is sent there for every name that is no username, with every view link', () => {
    for (const name of NOT_USERNAMES) {
      for (const link of LINKS) {
        for (const path of [`/${name}/text/${link}`, withSlash(`/${name}/text/${link}`)]) {
          expect(viaRouter(path), `next start: ${path}`).toBe(true);
          expect(viaManifest(path), `Vercel's routes manifest: ${path}`).toBe(true);
        }
      }
    }
  });

  it('is left alone for a username, in any letter case: its text route answers', () => {
    for (const name of USERNAMES) {
      for (const link of LINKS) {
        for (const path of [`/${name}/text/${link}`, withSlash(`/${name}/text/${link}`)]) {
          expect(viaRouter(path), `next start: ${path}`).toBe(false);
          expect(viaManifest(path), `Vercel's routes manifest: ${path}`).toBe(false);
        }
      }
    }
    for (const path of [
      '/pim/text/repairs',
      '/Pim/text/repairs',
      '/roundabout_radio/text/repairs/',
    ]) {
      expect(viaRouter(path), `next start: ${path}`).toBe(false);
      expect(viaManifest(path), `Vercel's routes manifest: ${path}`).toBe(false);
    }
  });

  it.each([
    '/_next/text/x',
    '/_NEXT/text/x',
    '/_vercel/text/x',
    '/a.b/other/x',
    '/a.b/texts/x',
    '/a.b/x/text',
    '/a.b/text/x/y',
    '/a.b/text',
    '/a.b/text/',
    '/a.b/text//x',
    NO_SUCH_PAGE,
  ])('%s is not taken by it', (path) => {
    expect(viaRouter(path), 'next start').toBe(false);
    expect(viaManifest(path), "Vercel's routes manifest").toBe(false);
  });

  it('leaves the two-part /<not-a-username>/text to the second rewrite', () => {
    for (const path of ['/a.b/text', '/A.B/Text/', '/wp-login.php/text']) {
      expect(routerRewrites(path), `next start: ${path}`).toBe(true);
      expect(manifestRewrites(path), `Vercel's routes manifest: ${path}`).toBe(true);
    }
  });

  it('is after the hand-over and the text rewrites in afterFiles, which no text rewrite takes first', () => {
    const all = afterFilesRewrites();
    expect(all.at(-1)).toEqual(third);
    for (const path of ['/a.b/text/x', '/A.B/text/x']) expect(textTakes(path), path).toBe(false);
  });
});
