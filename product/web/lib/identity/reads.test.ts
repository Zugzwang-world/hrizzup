import { ORPCError } from '@orpc/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EdgeTags } from '@/lib/api/caching.ts';
import type { DirectoryAnswer } from './answer.ts';
import { directoryCursor } from './forms/cursor.ts';
import { ACCOUNT_ID, found, madeInStudio, ORIGIN } from './forms/fixtures.ts';
import type { PageAnswer } from './page.ts';
import { makeReads } from './reads.ts';

/**
 * T33 (docs/design/identity-machine.md, section 13): the two reads, with what they reach out to stood in and the real `EdgeTags` collecting the
 * tags. `get` trims and lower-cases the name and the link and refuses a shape it can't be (400, the issue on its field), reads once, follows a
 * held name once, answers 404 for a missing page with no tags, tags what it shows, and turns a failed read into a 503 that never reaches the log
 * with the cause's text. `list` decodes the cursor (400 on one it didn't give), asks for the limit (50 by default) and hands the next page's
 * cursor on.
 */

const page = vi.fn<(name: string, link: string | null) => Promise<PageAnswer>>();
const directory = vi.fn<(after: string | null, size: number) => Promise<DirectoryAnswer>>();
const { readPage, listPages } = makeReads({ page, directory, origin: () => ORIGIN });

const OTHER_ID = '019a6b3c-0000-7000-8000-000000000002';

beforeEach(() => {
  page.mockReset();
  directory.mockReset();
});
afterEach(() => vi.restoreAllMocks());

async function failure(work: Promise<unknown>): Promise<ORPCError<string, unknown>> {
  try {
    await work;
  } catch (error) {
    expect(error).toBeInstanceOf(ORPCError);
    return error as ORPCError<string, unknown>;
  }
  throw new Error('It did not fail');
}

describe('identity.pages.get', () => {
  it('reads the page once, as asked, and tags the name asked and the account', async () => {
    page.mockResolvedValue(found());
    const tags = new EdgeTags();
    const answer = await readPage({ tags }, { username: 'pim' });
    expect(page).toHaveBeenCalledOnce();
    expect(page).toHaveBeenCalledWith('pim', null);
    expect(tags.list).toEqual(['identity:name:pim', `identity:acct:${ACCOUNT_ID}`]);
    expect(answer.account.username).toBe('pim');
    expect(answer.view.address).toBe(`${ORIGIN}/pim`);
  });

  it('has no shape yet for a page made in the studio, and says there is none', async () => {
    page.mockResolvedValue({ studio: madeInStudio('Mali', ACCOUNT_ID) });
    const tags = new EdgeTags();
    const error = await failure(readPage({ tags }, { username: 'mali' }));
    expect(error.status).toBe(404);
    expect(tags.list).toEqual([]);
  });

  it('trims and lower-cases the name and the link before it reads', async () => {
    page.mockResolvedValue(found({ link: { slug: 'repairs', title: null, listed: true } }));
    await readPage({ tags: new EdgeTags() }, { username: '  PiM ', link: ' Repairs' });
    expect(page).toHaveBeenCalledWith('pim', 'repairs');
  });

  it.each([
    '',
    'a',
    'ab',
    'a.b',
    'pim_',
    '_pim',
    'pi__m',
    '1234',
    'x'.repeat(31),
    'pim pim',
    'pím',
  ])('refuses the name %j with a 400 on `username`, before any read', async (username) => {
    const error = await failure(readPage({ tags: new EdgeTags() }, { username }));
    expect(error.status).toBe(400);
    expect(error.data).toMatchObject({ issues: [{ path: 'username' }] });
    expect(page).not.toHaveBeenCalled();
  });

  it.each(['', '9lives', 'Bad_Link', 'two words', '-lead', 'trail-', 'x'.repeat(65)])(
    'refuses the link %j with a 400 on `link`, before any read',
    async (link) => {
      const error = await failure(readPage({ tags: new EdgeTags() }, { username: 'pim', link }));
      expect(error.status).toBe(400);
      expect(error.data).toMatchObject({ issues: [{ path: 'link' }] });
      expect(page).not.toHaveBeenCalled();
    },
  );

  it('follows a held name once, by one more read of the new name and the same link, and tags all three', async () => {
    page.mockResolvedValueOnce({ found: false, redirect: { username: 'pim', link: 'repairs' } });
    page.mockResolvedValueOnce(
      found({ link: { slug: 'repairs', title: 'Repairs', listed: true } }),
    );
    const tags = new EdgeTags();
    const answer = await readPage({ tags }, { username: 'old_name', link: 'repairs' });
    expect(page.mock.calls).toEqual([
      ['old_name', 'repairs'],
      ['pim', 'repairs'],
    ]);
    expect(tags.list).toEqual([
      'identity:name:old_name',
      'identity:name:pim',
      `identity:acct:${ACCOUNT_ID}`,
    ]);
    expect(answer.account.username).toBe('pim');
  });

  it('does not follow a second hand-over: a name that is held and held again is a 404', async () => {
    page.mockResolvedValue({ found: false, redirect: { username: 'again', link: null } });
    const tags = new EdgeTags();
    const error = await failure(readPage({ tags }, { username: 'old_name' }));
    expect(error.status).toBe(404);
    expect(page).toHaveBeenCalledTimes(2);
    expect(tags.list).toEqual([]);
  });

  it.each(['no_name', 'no_link', 'unpublished'] as const)(
    'is a 404 "No such page" with no tag when the page is missing (%s)',
    async (reason) => {
      page.mockResolvedValue({ found: false, reason });
      const tags = new EdgeTags();
      const error = await failure(readPage({ tags }, { username: 'nobody' }));
      expect(error.status).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
      expect(error.message).toBe('No such page');
      expect(tags.list).toEqual([]);
    },
  );

  it('is a 503 "try again" when the database fails, and logs the cause’s message only', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    page.mockRejectedValue(new Error('connection to db.internal.example failed'));
    const tags = new EdgeTags();
    const error = await failure(readPage({ tags }, { username: 'pim' }));
    expect(error.status).toBe(503);
    expect(error.code).toBe('SERVICE_UNAVAILABLE');
    expect(error.message).toBe('The database is busy: try again');
    expect(tags.list).toEqual([]);
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toContain('stack');
    expect(log.mock.calls[0]?.[1]).toEqual({ message: 'connection to db.internal.example failed' });
  });

  it('is a 503 too when the second read, after a held name, fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    page.mockResolvedValueOnce({ found: false, redirect: { username: 'pim', link: null } });
    page.mockRejectedValueOnce(new Error('timeout'));
    const error = await failure(readPage({ tags: new EdgeTags() }, { username: 'old_name' }));
    expect(error.status).toBe(503);
  });
});

describe('identity.pages.list', () => {
  const rows = (ids: number): DirectoryAnswer['accounts'] =>
    Array.from({ length: ids }, (_, i) => ({
      username: `pim_${i}`,
      display_name: `Pim ${i}`,
      kind: 'person',
      published_at: '2026-12-20T05:40:34.19063Z',
    }));

  it('asks for the first 50 when nothing is sent, and answers the rows as pages', async () => {
    directory.mockResolvedValue({ accounts: rows(2), next: null });
    const answer = await listPages({ tags: new EdgeTags() }, undefined);
    expect(directory).toHaveBeenCalledWith(null, 50);
    expect(answer.next).toBeNull();
    expect(answer.pages.map((one) => one.username)).toEqual(['pim_0', 'pim_1']);
    expect(answer.pages[0]).toEqual({
      username: 'pim_0',
      displayName: 'Pim 0',
      kind: 'person',
      publishedAt: '2026-12-20T05:40:34.190Z',
      address: `${ORIGIN}/pim_0`,
      text: `${ORIGIN}/pim_0.md`,
    });
  });

  it('asks for the limit it is given', async () => {
    directory.mockResolvedValue({ accounts: [], next: null });
    await listPages({ tags: new EdgeTags() }, { limit: 7 });
    expect(directory).toHaveBeenCalledWith(null, 7);
  });

  it('decodes the cursor it gave before, and encodes where the next page starts', async () => {
    directory.mockResolvedValue({ accounts: rows(1), next: OTHER_ID });
    const answer = await listPages(
      { tags: new EdgeTags() },
      { cursor: directoryCursor(ACCOUNT_ID), limit: 1 },
    );
    expect(directory).toHaveBeenCalledWith(ACCOUNT_ID, 1);
    expect(answer.next).toBe(directoryCursor(OTHER_ID));
  });

  it.each([
    '',
    'not a cursor',
    '!!!',
    ACCOUNT_ID,
    btoa(`dir1:${ACCOUNT_ID}`),
    btoa('dir1:; drop table x'),
  ])('refuses the cursor %j with a 400 on `cursor`, before any read', async (cursor) => {
    const error = await failure(listPages({ tags: new EdgeTags() }, { cursor }));
    expect(error.status).toBe(400);
    expect(error.data).toMatchObject({ issues: [{ path: 'cursor' }] });
    expect(directory).not.toHaveBeenCalled();
  });

  it('adds no tag of its own (the contract’s `identity:directory` is the list’s)', async () => {
    directory.mockResolvedValue({ accounts: rows(1), next: null });
    const tags = new EdgeTags();
    await listPages({ tags }, undefined);
    expect(tags.list).toEqual([]);
  });

  it('is a 503 "try again" when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    directory.mockRejectedValue(new Error('timeout'));
    const error = await failure(listPages({ tags: new EdgeTags() }, undefined));
    expect(error.status).toBe(503);
    expect(error.message).toBe('The database is busy: try again');
  });
});
