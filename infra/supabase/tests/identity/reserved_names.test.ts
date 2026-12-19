import { reservedNames, reservedSlugs } from '@hrizzup/core';
import pg from 'pg';
import { describe, expect, it } from 'vitest';

/**
 * The words the site keeps for itself live twice: in code (`@hrizzup/core`'s reserved-names.ts, which the website's
 * own guard reads) and in the database, as `reserved` rows of `identity.usernames` that a migration seeds (data model,
 * section 4.4). This proves the two are the same words, on the fresh database the Database check builds, so a word added
 * to one and not the other fails here. The same goes for the words a page's link may not be: `identity.reserved_slugs`,
 * seeded by the pages migration, and `reserved-slugs.ts` (section 6.1).
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same fresh database.
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

async function reservedRows(): Promise<string[]> {
  const client = new pg.Client({
    connectionString: address,
    application_name: 'reserved-names-test',
  });
  await client.connect();
  try {
    const { rows } = await client.query<{ name: string }>(
      "select name from identity.usernames where state = 'reserved' order by name",
    );
    return rows.map((row) => row.name);
  } finally {
    await client.end();
  }
}

async function reservedSlugRows(): Promise<string[]> {
  const client = new pg.Client({
    connectionString: address,
    application_name: 'reserved-names-test',
  });
  await client.connect();
  try {
    const { rows } = await client.query<{ slug: string }>(
      'select slug from identity.reserved_slugs',
    );
    return rows.map((row) => row.slug).sort();
  } finally {
    await client.end();
  }
}

describe('reserved usernames', () => {
  it('are, in the fresh database, exactly the words of reserved-names.ts', async () => {
    const inDatabase = await reservedRows();
    const inCode = [...reservedNames].sort();
    expect(
      inDatabase.filter((word) => !inCode.includes(word)),
      'only in the database',
    ).toEqual([]);
    expect(
      inCode.filter((word) => !inDatabase.includes(word)),
      'only in code',
    ).toEqual([]);
    expect(inDatabase).toEqual(inCode);
  });

  it('are not empty, so the check above proves something', async () => {
    expect((await reservedRows()).length).toBeGreaterThan(100);
    expect(reservedNames.length).toBeGreaterThan(100);
  });
});

describe('reserved link slugs', () => {
  it('are, in the fresh database, exactly the words of reserved-slugs.ts', async () => {
    const inDatabase = await reservedSlugRows();
    const inCode = [...reservedSlugs].sort();
    expect(
      inDatabase.filter((word) => !inCode.includes(word)),
      'only in the database',
    ).toEqual([]);
    expect(
      inCode.filter((word) => !inDatabase.includes(word)),
      'only in code',
    ).toEqual([]);
    expect(inDatabase).toEqual(inCode);
  });

  it('are not empty, so the check above proves something', async () => {
    expect((await reservedSlugRows()).length).toBeGreaterThan(20);
    expect(reservedSlugs.length).toBeGreaterThan(20);
  });
});
