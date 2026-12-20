import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reservedNames, reservedSlugs } from '@hrizzup/core';
import { afterAll, describe, expect, it } from 'vitest';

// A person's page lives at hrizzup.com/<username>, so every top-level address of the site must be a name
// nobody can claim, or a username could shadow a page (data model, section 4.4). The words are kept once,
// in `@hrizzup/core`'s reserved-names.ts, and in the database as `reserved` rows. This reads the website's own
// folders: a top-level folder of app/ whose name could be a username must be in the list. It lives in the
// website so that adding a folder here runs it. (Addresses with a dot or a hyphen, such as llms.txt and
// sign-in-test, can never be usernames, so they need no word.)
//
// When it fails: add the word to the database first, in its own migration (`on conflict (name) do nothing`),
// then to reserved-names.ts. A word someone may already own goes to the founder first.

/** A username's shape (the database's `usernames_shape`, in code). */
function fitsUsernameShape(name: string): boolean {
  return (
    /^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$/.test(name) && /[a-z]/.test(name) && !name.includes('__')
  );
}

/**
 * The top-level addresses a list of app/ entries makes: its folders, leaving out route groups `(x)`, private
 * folders `_x` and dynamic folders `[x]` (and parallel-route slots `@x`), which are not part of an address.
 */
function addressFolders(entries: { name: string; isDirectory: () => boolean }[]): string[] {
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !/^\(.*\)$/.test(name) && !/^[_@]/.test(name) && !/^\[.*\]$/.test(name));
}

/** The folders that could be usernames, and so must be reserved. */
function usernameLike(folders: string[]): string[] {
  return folders.filter(fitsUsernameShape);
}

const dir = (name: string) => ({ name, isDirectory: () => true });
const file = (name: string) => ({ name, isDirectory: () => false });

describe("the website's top-level addresses", () => {
  const appFolder = fileURLToPath(new URL('../app', import.meta.url));
  const entries = readdirSync(appFolder, { withFileTypes: true });
  const folders = addressFolders(entries);

  it('are found: the folder is read, and its addresses are what the site has today', () => {
    // If a refactor moved app/ or emptied it, the check below would pass on nothing.
    expect(folders).toEqual(expect.arrayContaining(['api', 'auth', 'console', 'docs']));
    expect(usernameLike(folders).length).toBeGreaterThanOrEqual(7);
  });

  it('that could be a username are all reserved', () => {
    const missing = usernameLike(folders).filter((name) => !reservedNames.includes(name));
    expect(
      missing,
      `add these to reserved-names.ts, after the database: ${missing.join(', ')}`,
    ).toEqual([]);
  });

  it("can fail: the guard names a folder that isn't reserved, and skips what isn't an address", () => {
    const sample = [
      dir('api'),
      dir('brand-new'),
      dir('newpage'),
      dir('(marketing)'),
      dir('_private'),
      dir('[username]'),
      dir('@slot'),
      dir('sign-in-test'),
      dir('llms.txt'),
      file('page.tsx'),
      file('robots'),
    ];
    const found = usernameLike(addressFolders(sample));
    expect(found).toEqual(['api', 'newpage']);
    expect(found.filter((name) => !reservedNames.includes(name))).toEqual(['newpage']);
  });
});

// The same holds one level down (docs/design/pages.md, sections 3.3 and 4; T8). A page has views at `hrizzup.com/<username>/<link>`,
// served by `app/[username]/[link]`, and a few sub-addresses of the site's or the page's machine-readable forms (`/<username>/card`,
// `/<username>/json`) belong to a folder of their own beside it, `app/[username]/<word>`. A link may not be called any such word
// (`reservedSlugs`), or the page's own view would be shadowed, so every folder there but `[link]` must be one of them. And an address
// whose first part can't be a username (a dot, a hyphen) is rewritten to the site's "Page not found" before any dynamic route is
// tried (`lib/routing/rewrites.ts`), so a dynamic route under such a top-level folder could never answer: it is refused here.
//
// When the first part fails: add the word to the database first, in its own migration, then to reserved-slugs.ts (see that file).

/** The folders directly under `[username]/` that are sub-addresses: every one but `[link]` itself, which holds the views. */
function subAddresses(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => name !== '[link]');
}

/** A folder that makes an address take whatever part comes: `[x]`, `[...x]` or `[[...x]]`. */
const isDynamic = (name: string) => /^\[.+\]$/.test(name);

/**
 * The dynamic folders somewhere below the top-level address folders that can't be a username, as their paths from `app/`: the
 * routes the rewrites would shadow. Route groups, private folders and parallel slots aren't part of an address, so they are
 * walked through, never named.
 */
function shadowedRoutes(app: string): string[] {
  const found: string[] = [];
  /** `shown` is the folder's path with its groups left out, `foreign` whether its top-level address can't be a username. */
  const walk = (folder: string, path: string, shown: string[], foreign: boolean) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name.startsWith('_')) continue;
      const name = entry.name;
      const here = `${path}${name}`;
      if (/^\(.*\)$/.test(name) || name.startsWith('@')) {
        walk(join(folder, name), `${here}/`, shown, foreign);
        continue;
      }
      const topLevel = shown.length === 0;
      const underForeign = topLevel ? !isDynamic(name) && !fitsUsernameShape(name) : foreign;
      if (underForeign && isDynamic(name)) found.push(here);
      walk(join(folder, name), `${here}/`, [...shown, name], underForeign);
    }
  };
  walk(app, '', [], false);
  return found;
}

describe("the website's sub-addresses of a page", () => {
  const appFolder = fileURLToPath(new URL('../app', import.meta.url));

  it('are found: the folder holds the views and nothing else but sub-addresses', () => {
    const entries = readdirSync(join(appFolder, '[username]'), { withFileTypes: true });
    expect(entries.map((entry) => entry.name)).toEqual(
      expect.arrayContaining(['[link]', 'page.tsx']),
    );
  });

  it('are all words a link may not be called', () => {
    const missing = subAddresses(join(appFolder, '[username]')).filter(
      (word) => !reservedSlugs.includes(word),
    );
    expect(
      missing,
      `add these to reserved-slugs.ts, after the database: ${missing.join(', ')}`,
    ).toEqual([]);
  });

  it('are not hiding a dynamic route under a top-level address that is never a username', () => {
    expect(shadowedRoutes(appFolder)).toEqual([]);
  });
});

describe("the guards for a page's sub-addresses can fail", () => {
  const folder = mkdtempSync(join(tmpdir(), 'hrizzup-reserved-'));
  afterAll(() => rmSync(folder, { recursive: true, force: true }));
  const make = (...paths: string[]) => {
    for (const path of paths) mkdirSync(join(folder, path), { recursive: true });
  };

  it('names a sub-address that is not a reserved word, and leaves `[link]` and the words alone', () => {
    make('[username]/[link]', '[username]/json', '[username]/card', '[username]/brand-new');
    const found = subAddresses(join(folder, '[username]'));
    expect(found.sort()).toEqual(['brand-new', 'card', 'json']);
    expect(found.filter((word) => !reservedSlugs.includes(word))).toEqual(['brand-new']);
  });

  it('names a dynamic route under a top-level folder that is not a username, through groups', () => {
    make(
      'docs/[guide]',
      'api/v1/[call]',
      'sign-in-test/[step]',
      'llms.txt/[...rest]',
      '(group)/some-thing/[[...rest]]',
      '(group)/fine/[id]',
      '_private/[id]',
      '[username]/[link]',
      'some-thing-else/deeper/[id]',
    );
    expect(shadowedRoutes(folder).sort()).toEqual([
      '(group)/some-thing/[[...rest]]',
      'llms.txt/[...rest]',
      'sign-in-test/[step]',
      'some-thing-else/deeper/[id]',
    ]);
  });
});
