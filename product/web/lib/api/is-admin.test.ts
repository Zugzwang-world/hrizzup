import { describe, expect, it, vi } from 'vitest';
import { isAdmin } from './is-admin.ts';

/** The account a check is made for, and the statements the database sees, with the transaction's own set-up. */
const ACCOUNT = '00000000-0000-4000-8000-0000000000c1';

function poolAnswering(answer: unknown) {
  const queries: { text: string; values: unknown[] | undefined }[] = [];
  const client = {
    query: vi.fn(async (text: string, values?: unknown[]) => {
      queries.push({ text, values });
      return text.startsWith('select admin.is_admin') ? { rows: [{ answer }] } : { rows: [] };
    }),
    release: vi.fn(),
  };
  return { pool: { connect: async () => client }, queries, client };
}

describe('isAdmin', () => {
  it('asks the database itself, as the account, in one transaction', async () => {
    const { pool, queries, client } = poolAnswering(true);
    await expect(isAdmin(pool as never, ACCOUNT)).resolves.toBe(true);
    expect(queries.map((query) => query.text)).toEqual([
      'begin',
      expect.stringContaining('set_config'),
      'select admin.is_admin() as answer',
      'commit',
    ]);
    expect(queries[1]?.values).toContain(ACCOUNT);
    expect(client.release).toHaveBeenCalled();
  });

  it('is true only for a database answer of true', async () => {
    await expect(isAdmin(poolAnswering(false).pool as never, ACCOUNT)).resolves.toBe(false);
    await expect(isAdmin(poolAnswering(null).pool as never, ACCOUNT)).resolves.toBe(false);
    await expect(isAdmin(poolAnswering('true').pool as never, ACCOUNT)).resolves.toBe(false);
  });
});
