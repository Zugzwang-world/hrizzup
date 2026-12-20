import { identity, type Meta } from '@hrizzup/api';
import { defaultSettings, findRecord } from '@hrizzup/elements';
import { ORPCError } from '@orpc/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isReachable } from '@/lib/api/reachable.ts';
import { accountOf, type CallDeps, makeCalls, normaliseUsername, sessionOf } from './calls.ts';
import type { Purge } from './purge.ts';

/**
 * Identity's five calls (design, test T16): the order each follows (the session, the limits, the website's own checks, the
 * transaction as the signed-in user, the purge after it, the answer without `purge`); the checks that are made before the
 * database sees anything; and the limits, counted by the signed-in user and never by an ID from the request. The database,
 * Redis and Vercel are stood in for by things that record what is asked of them and in what order.
 */

const signedInUser = vi.hoisted(() => ({ value: null as { id: string } | null }));
vi.mock('@/lib/api/context.ts', () => ({ signedIn: async () => signedInUser.value }));

const USER = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e99';
const PAGE = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e11';
const ELEMENT = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e13';
const LINK = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e12';
const ACCOUNT = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e10';
const REQUEST = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f01';

const accountRow = {
  id: ACCOUNT,
  kind: 'business' as const,
  username: 'roundabout_radio',
  display_name: 'Roundabout Radio Repair',
  listed: true,
  claimed: true,
  tribute: false,
  made_by: null,
  created_at: '2026-12-20T09:30:00.123456Z',
};
const clears: Purge = { account: ACCOUNT, names: ['roundabout_radio'], directory: false };
const clearsNothing: Purge = { account: null, names: [], directory: false };

/** What the database's functions answer, by function name, in the shape they make. */
const rows = {
  create_account: {
    account: accountRow,
    role: 'owner',
    page: { id: PAGE },
    root_link: { id: LINK },
    purge: { account: null, names: ['roundabout_radio'], directory: false },
  },
  update_account: { account: accountRow, purge: clears },
  add_element: {
    element: { id: ELEMENT, revision: 1 },
    placement: { link_id: LINK, position: 3 },
    page: { draft_revision: 4 },
    purge: clearsNothing,
  },
  set_shown: { element: { id: ELEMENT, shown: false }, purge: clears },
  publish: {
    version: { number: 2, published_at: '2026-12-20T09:45:00.5Z' },
    unchanged: false,
    purge: clears,
  },
} as const;

/** A set of stand-ins that write down, in one list, everything the calls reach out to. */
function world(options: { limit?: 'write' | 'publish'; session?: 'none' | 'key' | 'ok' } = {}) {
  const events: string[] = [];
  const allowed: [string, string][] = [];
  const queries: { sql: string; values: unknown[] }[] = [];
  const purged: Purge[] = [];
  const deps: CallDeps = {
    session: async () => {
      events.push('session');
      if (options.session === 'none') {
        throw new ORPCError('UNAUTHORIZED', { status: 401, message: 'Not signed in' });
      }
      if (options.session === 'key') {
        throw new ORPCError('FORBIDDEN', { status: 403, data: { reason: 'key' } });
      }
      return { id: USER };
    },
    allow: async (name, userId) => {
      events.push(`allow ${name}`);
      allowed.push([name, userId]);
      if (
        (options.limit === 'write' && name === 'identity-write') ||
        (options.limit === 'publish' && name === 'identity-publish')
      ) {
        throw new ORPCError('TOO_MANY_REQUESTS', {
          status: 429,
          data: {
            reason: name === 'identity-write' ? 'identity_write' : 'identity_publish',
            retryAfterSeconds: 9,
          },
        });
      }
    },
    run: async (userId, work) => {
      events.push(`run as ${userId}`);
      return work({
        query: async (sql: string, values?: unknown[]) => {
          events.push('query');
          queries.push({ sql, values: values ?? [] });
          const fn = /identity\.(\w+)\(/.exec(sql)?.[1] as keyof typeof rows;
          return { rows: [{ answer: rows[fn] }] } as never;
        },
      });
    },
    purge: async (purge) => {
      events.push('purge');
      purged.push(purge);
      return purge.names.length > 0 || purge.account !== null ? 'updated' : 'unchanged';
    },
  };
  return { deps, events, allowed, queries, purged, calls: makeCalls(deps) };
}

const context = () => ({ headers: new Headers(), resHeaders: new Headers() });

const create: identity.CreateAccountInput = {
  requestId: REQUEST,
  kind: 'business',
  username: 'roundabout_radio',
  displayName: 'Roundabout Radio Repair',
};
const update: identity.UpdateAccountInput = {
  id: ACCOUNT,
  requestId: REQUEST,
  displayName: 'Roundabout Radio Repair Shop',
  listed: false,
};
const about = findRecord('content/about-me-card', 1);
const moon = findRecord('widgets/moon-phase', 1);
if (!about || !moon) throw new Error('The records the tests use are gone');
const add: identity.AddElementInput = {
  id: PAGE,
  requestId: REQUEST,
  element: 'content/about-me-card',
  version: 1,
  kind: 'for_visitors',
  settings: defaultSettings(about),
  linkId: LINK,
};
const shown: identity.SetShownInput = { id: ELEMENT, requestId: REQUEST, shown: false };
const publish: identity.PublishInput = { id: PAGE, requestId: REQUEST, draftRevision: 4 };

const WRITE_ORDER = ['session', 'allow identity-write'];

describe('each call, in order', () => {
  it('create: the session, the write limit, the transaction as the user, the purge, the answer', async () => {
    const w = world();
    const answer = await w.calls.createAccount(context(), create);
    expect(w.events).toEqual([...WRITE_ORDER, `run as ${USER}`, 'query', 'purge']);
    expect(w.queries[0]?.sql).toBe('select identity.create_account($1, $2, $3, $4) as answer');
    expect(w.queries[0]?.values).toEqual([
      REQUEST,
      'business',
      'roundabout_radio',
      'Roundabout Radio Repair',
    ]);
    expect(answer).toEqual({
      account: {
        id: ACCOUNT,
        kind: 'business',
        username: 'roundabout_radio',
        displayName: 'Roundabout Radio Repair',
        listed: true,
        claimed: true,
        createdAt: '2026-12-20T09:30:00.123456Z',
      },
      role: 'owner',
      page: { id: PAGE },
      rootLink: { id: LINK },
      publicPage: 'updated',
    });
    expect(w.purged).toEqual([rows.create_account.purge]);
  });

  it('update: sends only what was changed, answers the account and what visitors see', async () => {
    const w = world();
    const answer = await w.calls.updateAccount(context(), update);
    expect(w.events).toEqual([...WRITE_ORDER, `run as ${USER}`, 'query', 'purge']);
    expect(w.queries[0]?.sql).toBe('select identity.update_account($1, $2, $3::jsonb) as answer');
    expect(w.queries[0]?.values).toEqual([
      REQUEST,
      ACCOUNT,
      JSON.stringify({ display_name: 'Roundabout Radio Repair Shop', listed: false }),
    ]);
    expect(answer.publicPage).toBe('updated');
    expect(answer.account.displayName).toBe('Roundabout Radio Repair');
    const only = world();
    await only.calls.updateAccount(context(), { id: ACCOUNT, requestId: REQUEST, listed: true });
    expect(only.queries[0]?.values[2]).toBe(JSON.stringify({ listed: true }));
  });

  it('add: the checks come after the limit and before the transaction, and the settings are sent as checked', async () => {
    const w = world();
    const answer = await w.calls.addElement(context(), add);
    expect(w.events).toEqual([...WRITE_ORDER, `run as ${USER}`, 'query', 'purge']);
    expect(w.queries[0]?.sql).toBe(
      'select identity.add_element($1, $2, $3, $4, $5, $6::jsonb, $7, $8) as answer',
    );
    expect(w.queries[0]?.values).toEqual([
      REQUEST,
      PAGE,
      'content/about-me-card',
      1,
      'for_visitors',
      JSON.stringify(add.settings),
      LINK,
      null,
    ]);
    expect(answer).toEqual({
      element: { id: ELEMENT, revision: 1 },
      placement: { linkId: LINK, position: 3 },
      page: { draftRevision: 4 },
      publicPage: 'unchanged',
    });
  });

  it('setShown: the same order, answering the element and what visitors see', async () => {
    const w = world();
    const answer = await w.calls.setShown(context(), shown);
    expect(w.events).toEqual([...WRITE_ORDER, `run as ${USER}`, 'query', 'purge']);
    expect(w.queries[0]?.sql).toBe('select identity.set_shown($1, $2, $3) as answer');
    expect(w.queries[0]?.values).toEqual([REQUEST, ELEMENT, false]);
    expect(answer).toEqual({ element: { id: ELEMENT, shown: false }, publicPage: 'updated' });
  });

  it('publish: the write limit, then the publish limit, then the transaction, the purge and the answer', async () => {
    const w = world();
    const answer = await w.calls.publish(context(), publish);
    expect(w.events).toEqual([
      'session',
      'allow identity-write',
      'allow identity-publish',
      `run as ${USER}`,
      'query',
      'purge',
    ]);
    expect(w.queries[0]?.sql).toBe('select identity.publish($1, $2, $3) as answer');
    expect(w.queries[0]?.values).toEqual([REQUEST, PAGE, 4]);
    expect(answer).toEqual({
      version: { number: 2, publishedAt: '2026-12-20T09:45:00.5Z' },
      unchanged: false,
      publicPage: 'updated',
    });
  });

  it('never lets `purge` out in an answer, and builds each answer field by field', async () => {
    const w = world();
    const answers = [
      await w.calls.createAccount(context(), create),
      await w.calls.updateAccount(context(), update),
      await w.calls.addElement(context(), add),
      await w.calls.setShown(context(), shown),
      await w.calls.publish(context(), publish),
    ];
    for (const answer of answers) {
      expect(JSON.stringify(answer)).not.toMatch(/purge|tribute|made_by|display_name|root_link/);
    }
  });

  it('purges after the transaction has returned, never inside it', async () => {
    const w = world();
    await w.calls.publish(context(), publish);
    expect(w.events.indexOf('purge')).toBeGreaterThan(w.events.indexOf('query'));
    expect(w.events.at(-1)).toBe('purge');
  });
});

describe('the session', () => {
  it('stops every call before a limit is counted, so nobody signed in or with a key spends one', async () => {
    for (const session of ['none', 'key'] as const) {
      const w = world({ session });
      const refused = [
        w.calls.createAccount(context(), create),
        w.calls.updateAccount(context(), update),
        w.calls.addElement(context(), add),
        w.calls.setShown(context(), shown),
        w.calls.publish(context(), publish),
      ];
      for (const one of refused) {
        await expect(one).rejects.toMatchObject({
          status: session === 'none' ? 401 : 403,
        });
      }
      expect(w.events).toEqual(Array(5).fill('session'));
    }
  });

  it('is 401 with nobody signed in, and 403 `key` for a request that carries a key, whichever key', async () => {
    signedInUser.value = null;
    await expect(sessionOf(new Headers())).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
    signedInUser.value = { id: USER };
    await expect(sessionOf(new Headers())).resolves.toEqual({ id: USER });
    for (const header of [
      `Bearer hz_demo_${'a'.repeat(43)}`,
      `Key hz_demo_${'a'.repeat(43)}`,
      'Bearer hz_not_a_valid_key',
    ]) {
      await expect(sessionOf(new Headers({ authorization: header }))).rejects.toMatchObject({
        status: 403,
        code: 'FORBIDDEN',
        data: { reason: 'key' },
      });
    }
    // A session token on the header (the app's) is a session, not a key.
    await expect(
      sessionOf(new Headers({ authorization: 'Bearer token.value.here' })),
    ).resolves.toEqual({
      id: USER,
    });
    signedInUser.value = null;
  });
});

describe('the limits', () => {
  it('count the signed-in user, never an ID from the request', async () => {
    const w = world();
    const other = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8daaaa';
    await w.calls.updateAccount(context(), { ...update, id: other });
    await w.calls.addElement(context(), { ...add, id: other });
    await w.calls.setShown(context(), { ...shown, id: other });
    await w.calls.publish(context(), { ...publish, id: other });
    expect(w.allowed.length).toBe(5);
    for (const [, id] of w.allowed) expect(id).toBe(USER);
    expect(w.allowed.map(([name]) => name)).toEqual([
      'identity-write',
      'identity-write',
      'identity-write',
      'identity-write',
      'identity-publish',
    ]);
  });

  it('are asked in order, the write limit first, so a refused write never reaches a check or the database', async () => {
    const w = world({ limit: 'write' });
    await expect(
      w.calls.createAccount(context(), { ...create, username: 'Not Valid!' }),
    ).rejects.toMatchObject({ status: 429, data: { reason: 'identity_write' } });
    await expect(
      w.calls.addElement(context(), { ...add, element: 'nothing/here' }),
    ).rejects.toMatchObject({
      status: 429,
    });
    expect(w.events.filter((event) => event.startsWith('run') || event === 'query')).toEqual([]);
  });

  it('refuse a publish past its own limit after the write limit passed, and before any read', async () => {
    const w = world({ limit: 'publish' });
    await expect(w.calls.publish(context(), publish)).rejects.toMatchObject({
      status: 429,
      data: { reason: 'identity_publish' },
    });
    expect(w.events).toEqual(['session', 'allow identity-write', 'allow identity-publish']);
  });

  it('are the only limits a write has: nothing but publish counts the publish limit', async () => {
    const w = world();
    await w.calls.createAccount(context(), create);
    await w.calls.addElement(context(), add);
    expect(w.allowed.map(([name]) => name)).not.toContain('identity-publish');
  });
});

describe('the website’s own checks, before the database', () => {
  it('create refuses a username that is not a username’s shape, 400 on `username`', async () => {
    for (const bad of [
      'ab',
      'a__b',
      '_ab',
      'ab_',
      'pim name',
      'pim.name',
      'пим',
      '123',
      'a'.repeat(31),
      'Kelvin\u212A',
    ]) {
      const w = world();
      await expect(
        w.calls.createAccount(context(), { ...create, username: bad }),
      ).rejects.toMatchObject({
        code: 'BAD_REQUEST',
        status: 400,
        data: { issues: [{ path: 'username' }] },
      });
      expect(w.events, bad).toEqual(WRITE_ORDER);
    }
  });

  it('create trims and lower-cases a username, ASCII letters only, and sends the normal form', async () => {
    const w = world();
    await w.calls.createAccount(context(), { ...create, username: '  Roundabout_Radio ' });
    expect(w.queries[0]?.values[2]).toBe('roundabout_radio');
    expect(normaliseUsername(' PIM ')).toBe('pim');
    // Only ASCII capitals change: the Kelvin sign stays, so the shape check refuses the name.
    expect(normaliseUsername('K\u212A')).toBe('k\u212A');
  });

  it('add refuses an element the library doesn’t have: 422 `unknown_element`', async () => {
    const w = world();
    for (const input of [
      { ...add, element: 'content/nothing' },
      { ...add, version: 2 },
      { ...add, element: '__proto__' },
    ]) {
      await expect(w.calls.addElement(context(), input)).rejects.toMatchObject({
        code: 'REFUSED',
        status: 422,
        data: { reason: 'unknown_element' },
      });
    }
    expect(w.queries).toEqual([]);
    expect(w.purged).toEqual([]);
  });

  it('add refuses settings with problems: 400, each problem in `data.issues` under `settings`', async () => {
    const w = world();
    const settings = structuredClone(defaultSettings(about)) as { slots: Record<string, unknown> };
    settings.slots.title = '';
    settings.slots.nonsense = 1;
    const refusal = await w.calls
      .addElement(context(), { ...add, settings: settings as never })
      .then(
        () => null,
        (error: unknown) =>
          error as ORPCError<string, { issues: { path: string; message: string }[] }>,
      );
    expect(refusal).toMatchObject({ code: 'BAD_REQUEST', status: 400 });
    const issues = refusal?.data.issues ?? [];
    expect(issues.map((issue) => issue.path)).toEqual(
      expect.arrayContaining(['settings.slots.title', 'settings.slots.nonsense']),
    );
    expect(issues.find((issue) => issue.path === 'settings.slots.title')?.message).toBe(
      'too_short',
    );
    expect(w.queries).toEqual([]);
  });

  it('add refuses settings that are not even an envelope, with the whole value as the path', async () => {
    const w = world();
    await expect(
      w.calls.addElement(context(), { ...add, settings: { tokens: [], slots: {} } as never }),
    ).rejects.toMatchObject({
      status: 400,
      data: { issues: [{ path: expect.stringMatching(/^settings/) }] },
    });
    expect(w.queries).toEqual([]);
  });

  it('add refuses a kind the element doesn’t allow: 422 `kind_not_allowed`', async () => {
    const w = world();
    await expect(w.calls.addElement(context(), { ...add, kind: 'for_you' })).rejects.toMatchObject({
      code: 'REFUSED',
      status: 422,
      data: { reason: 'kind_not_allowed' },
    });
    expect(w.queries).toEqual([]);
    // The moon allows for_you, so the same kind is taken there.
    const allowed = await w.calls.addElement(context(), {
      ...add,
      element: 'widgets/moon-phase',
      kind: 'for_you',
      settings: defaultSettings(moon),
    });
    expect(allowed.element.id).toBe(ELEMENT);
    expect(w.queries).toHaveLength(1);
  });

  it('add never reaches here with `with_visitors`: the strict input refuses it as a bad request', () => {
    expect(identity.addElementInput.safeParse({ ...add, kind: 'with_visitors' }).success).toBe(
      false,
    );
  });

  it('every refusal leaves the limit counted and the transaction and the purge untouched', async () => {
    const w = world();
    await w.calls.addElement(context(), { ...add, element: 'content/nothing' }).catch(() => {});
    expect(w.events).toEqual(WRITE_ORDER);
    expect(w.purged).toEqual([]);
  });
});

describe('what the database refuses', () => {
  it('is never purged: a refusal leaves the pages as they were', async () => {
    const w = world();
    w.deps.run = async () => {
      throw new ORPCError('CONFLICT', { status: 409, data: { reason: 'stale_draft' } });
    };
    const calls = makeCalls(w.deps);
    await expect(calls.publish(context(), publish)).rejects.toMatchObject({ status: 409 });
    expect(w.purged).toEqual([]);
  });
});

describe('the answer’s account', () => {
  it('has the seven fields of the contract and leaves the others at home', () => {
    expect(Object.keys(accountOf(accountRow)).sort()).toEqual(
      ['claimed', 'createdAt', 'displayName', 'id', 'kind', 'listed', 'username'].sort(),
    );
  });
});

describe('which calls can be reached', () => {
  const call = (meta: Partial<Meta> = {}) => ({ '~orpc': { meta } });
  const paths = [
    ['identity', 'accounts', 'create'],
    ['identity', 'accounts', 'update'],
    ['identity', 'elements', 'add'],
    ['identity', 'elements', 'setShown'],
    ['identity', 'pages', 'publish'],
  ];

  afterEach(() => vi.unstubAllEnvs());

  it('leaves out every identity call where identity is off (production), and keeps them where it is on', () => {
    for (const path of paths) {
      expect(isReachable(path, call(), true, false), path.join('.')).toBe(false);
      expect(isReachable(path, call(), false, false), path.join('.')).toBe(false);
      expect(isReachable(path, call(), true, true), path.join('.')).toBe(true);
    }
    expect(isReachable(['health'], call(), true, false)).toBe(true);
    expect(isReachable(['social', 'me', 'get'], call(), true, false)).toBe(true);
  });

  it('reads the environment when it isn’t told: on staging, its previews and this Mac, off on production', () => {
    const path = ['identity', 'pages', 'publish'];
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
    expect(isReachable(path, call())).toBe(true);
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    expect(isReachable(path, call())).toBe(false);
    expect(isReachable(['health'], call())).toBe(true);
  });
});
