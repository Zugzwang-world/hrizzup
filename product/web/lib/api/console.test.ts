import { createRouterClient } from '@orpc/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * The console's calls in the website's API (lib/api/console.ts): to anyone but an admin, signed in or
 * not, and whatever they send, each answers exactly as an address the API doesn't have; on production,
 * to everyone. The database's own checks are tested with the database (infra/supabase/tests); here, who
 * is signed in, whether they're an admin, and the database are stood in for. The invites' list stands for
 * every call under `admin.social`, which all pass the same gate.
 */

const signedIn = vi.fn();
const isAdmin = vi.fn();
const asked: { text: string; values: unknown[] | undefined }[] = [];

const client = {
  query: vi.fn(async (text: string, values?: unknown[]) => {
    if (['begin', 'commit', 'rollback'].includes(text) || text.startsWith('select set_config')) {
      return { rows: [] };
    }
    asked.push({ text, values });
    return { rows: [{ answer: { invites: [], next: null } }] };
  }),
  release: vi.fn(),
};

vi.mock('./context.ts', () => ({ signedIn: (headers: Headers) => signedIn(headers) }));
vi.mock('./is-admin.ts', () => ({ isAdmin: (...args: unknown[]) => isAdmin(...args) }));
vi.mock('@/lib/db.ts', () => ({ database: () => ({ connect: async () => client }) }));

const { router } = await import('./router.ts');

const api = () => createRouterClient(router, { context: { headers: new Headers() } });
const ADMIN = { id: '00000000-0000-4000-8000-0000000000c1', email: 'ada@console.test' };
const STRANGER = { ...ADMIN, id: '00000000-0000-4000-8000-0000000000c2' };

beforeEach(() => {
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  asked.length = 0;
});

/** The API's answer to an address it doesn't have. */
const noSuchCall = { code: 'NOT_FOUND', status: 404, message: 'No such call' };

describe("the console's calls", () => {
  it('answer an admin, after the database says the account is one', async () => {
    signedIn.mockResolvedValue(ADMIN);
    isAdmin.mockResolvedValue(true);
    await expect(api().admin.social.invites.list({})).resolves.toEqual({ invites: [], next: null });
    expect(isAdmin).toHaveBeenCalledWith(expect.anything(), ADMIN.id);
    expect(asked.map((statement) => statement.text)).toEqual([
      'select social.admin_invites($1, $2) as answer',
    ]);
  });

  it("answer anyone else, signed in or not, as an address the API doesn't have", async () => {
    signedIn.mockResolvedValue(null);
    await expect(api().admin.social.invites.list({})).rejects.toMatchObject(noSuchCall);
    signedIn.mockResolvedValue(STRANGER);
    isAdmin.mockResolvedValue(false);
    await expect(api().admin.social.invites.list({})).rejects.toMatchObject(noSuchCall);
    expect(asked).toEqual([]);
  });

  it('answer an account whose admin check fails as not an admin, so a failure gives nothing away', async () => {
    signedIn.mockResolvedValue(ADMIN);
    isAdmin.mockRejectedValue(Object.assign(new Error('connection lost'), { code: '08006' }));
    await expect(api().admin.social.invites.list({})).rejects.toMatchObject(noSuchCall);
    expect(asked).toEqual([]);
  });

  it('check who is asking before reading what they sent, so a bad input gives nothing away', async () => {
    signedIn.mockResolvedValue(STRANGER);
    isAdmin.mockResolvedValue(false);
    await expect(
      api().admin.social.invites.create({ email: 'not an email' } as never),
    ).rejects.toMatchObject(noSuchCall);
    signedIn.mockResolvedValue(null);
    await expect(api().admin.social.invites.list({ limit: -1 } as never)).rejects.toMatchObject(
      noSuchCall,
    );
    // An admin's bad input, by contrast, is refused as such.
    signedIn.mockResolvedValue(ADMIN);
    isAdmin.mockResolvedValue(true);
    await expect(api().admin.social.invites.list({ limit: -1 } as never)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    expect(asked).toEqual([]);
  });

  it("don't exist on production, until launch, for anyone: admins included", async () => {
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    signedIn.mockResolvedValue(ADMIN);
    isAdmin.mockResolvedValue(true);
    await expect(api().admin.social.invites.list({})).rejects.toMatchObject(noSuchCall);
    expect(isAdmin).not.toHaveBeenCalled();
  });
});
