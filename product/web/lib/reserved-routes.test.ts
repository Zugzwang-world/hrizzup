import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { reservedNames } from '@hrizzup/core';
import { describe, expect, it } from 'vitest';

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
