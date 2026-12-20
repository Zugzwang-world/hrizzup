import { contract, isIdentityCall, isSocialCall, type Meta, procedures } from '@hrizzup/api';
import { health, social as socialExamples } from '@hrizzup/api/examples';
import { createRouterClient, isProcedure, os, Procedure } from '@orpc/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './base.ts';
import { isReachable, reachable } from './reachable.ts';
import { router } from './router.ts';

/**
 * Which calls of the typed API can be reached (docs/social/build.md, D9 and D14): the live ones, and
 * where social is off (production, until launch) none of social's. The route serves a router with
 * the others left out (so an address for one is unmatched, and answers as any address the API doesn't
 * have, which `app/api/v1/[[...rest]]/social.test.ts` holds to the byte), and the website's own
 * server code, which calls in process, is turned away by the same rule (base.ts).
 */

const call = (meta: Partial<Meta> = {}) => ({ '~orpc': { meta } });

describe('isReachable', () => {
  it('is true for a live call, anywhere', () => {
    expect(isReachable(['health'], call(), true)).toBe(true);
    expect(isReachable(['health'], call(), false)).toBe(true);
    expect(isReachable(['social', 'me', 'get'], call({ beta: true }), true)).toBe(true);
  });

  it('is false for a call not live yet, anywhere, whoever it is for', () => {
    for (const path of [['health'], ['social', 'me', 'get'], ['admin', 'social', 'x']]) {
      expect(isReachable(path, call({ live: false }), true), path.join('.')).toBe(false);
      expect(isReachable(path, call({ live: false }), false), path.join('.')).toBe(false);
    }
  });

  it('is false for every social call where social is off, even a live one, and true for the others', () => {
    for (const path of [
      ['social', 'agents', 'register'],
      ['owner', 'agent'],
      ['admin', 'social', 'invites', 'create'],
    ]) {
      expect(isReachable(path, call(), false), path.join('.')).toBe(false);
      expect(isReachable(path, call(), true), path.join('.')).toBe(true);
    }
    for (const path of [['health'], ['me'], ['keys', 'list'], ['auth', 'settings']]) {
      expect(isReachable(path, call(), false), path.join('.')).toBe(true);
    }
  });
});

describe('the router the route serves', () => {
  const all = (tree: object) => procedures(tree).map(([name]) => name);
  const social = all(contract).filter((name) => isSocialCall(name.split('.')));

  it('has a handler for every social call, so the pruning is what hides them', () => {
    // The agents' five calls, the owner's six and the console's ten.
    expect(social.length).toBe(21);
    expect(all(router)).toEqual(expect.arrayContaining(social));
  });

  it('leaves out every call not live yet, and keeps every other', () => {
    const served = all(reachable(router, (path, one) => isReachable(path, one, true)));
    const live = procedures(contract)
      .filter(([, procedure]) => procedure['~orpc'].meta.live !== false)
      .map(([name]) => name);
    expect(served.sort()).toEqual(live.sort());
    // Of social's calls, only the live ones are served.
    const servedSocial = served.filter((name) => isSocialCall(name.split('.')));
    expect(servedSocial).toEqual(social.filter((name) => live.includes(name)).sort());
    expect(servedSocial).toEqual(
      expect.arrayContaining(['admin.social.invites.create', 'social.agents.register']),
    );
    expect(served).toEqual(expect.arrayContaining(['health', 'me', 'keys.list']));
  });

  it('leaves out every social call, live or not, where social is off', () => {
    const served = all(reachable(router, (path, one) => isReachable(path, one, false)));
    expect(served.some((name) => isSocialCall(name.split('.')))).toBe(false);
    expect(served).toEqual(expect.arrayContaining(['health', 'me', 'keys.create']));
  });

  it('is a copy of fresh groups, so the original keeps every call and carries nothing over', () => {
    const copy = reachable(router, () => true) as Record<string, unknown>;
    expect(copy).not.toBe(router);
    expect(copy.keys).not.toBe((router as Record<string, unknown>).keys);
    expect(all(copy)).toEqual(all(router));
    // The copy holds the very procedures, so a call that is served is the real one.
    const served = (copy.keys as Record<string, unknown>).list;
    expect(isProcedure(served)).toBe(true);
    expect(served).toBe((router.keys as Record<string, unknown>).list);
    expect(all(router).length).toBe(procedures(contract).length);
  });

  it('drops a group left with no call, and prunes by any rule it is given', () => {
    const live = os.meta({ caching: { kind: 'personal' } }).handler(() => 'live');
    const later = os.meta({ caching: { kind: 'personal' }, live: false }).handler(() => 'later');
    const small = { stories: { later }, keys: { list: live, deeper: { later } } };
    const served = reachable(small, (_path, one) => one['~orpc'].meta.live !== false) as {
      stories?: unknown;
      keys: { list: unknown; deeper?: unknown };
    };
    expect(served.stories).toBeUndefined();
    expect(served.keys.deeper).toBeUndefined();
    expect(served.keys.list).toBe(live);
  });
});

describe('identity’s calls', () => {
  const all = (tree: object) => procedures(tree).map(([name]) => name);
  const identity = all(contract).filter((name) => isIdentityCall(name.split('.')));

  afterEach(() => vi.unstubAllEnvs());

  it('have a handler each, so the pruning is what hides them on production', () => {
    // The five writes and, since P1.5, the two public reads.
    expect(identity).toHaveLength(7);
    expect(all(router)).toEqual(expect.arrayContaining(identity));
  });

  it('are served where identity is on, and none is where it is off, whichever way social goes', () => {
    for (const social of [true, false]) {
      const on = all(reachable(router, (path, one) => isReachable(path, one, social, true)));
      expect(on).toEqual(expect.arrayContaining(identity));
      const off = all(reachable(router, (path, one) => isReachable(path, one, social, false)));
      expect(off.some((name) => isIdentityCall(name.split('.')))).toBe(false);
      expect(off).toEqual(expect.arrayContaining(['health', 'me', 'keys.list']));
    }
  });

  it('are not social’s: social off leaves them, and identity off leaves social’s', () => {
    const noSocial = all(reachable(router, (path, one) => isReachable(path, one, false, true)));
    expect(noSocial).toEqual(expect.arrayContaining(identity));
    expect(noSocial.some((name) => isSocialCall(name.split('.')))).toBe(false);
    const noIdentity = all(reachable(router, (path, one) => isReachable(path, one, true, false)));
    expect(noIdentity).toEqual(expect.arrayContaining(['social.agents.register']));
  });

  it('are called in process as any other call is, and answer "No such call" where identity is off', async () => {
    // The in-process path (base.ts's first middleware) reads the environment, as the route does.
    const { createRouterClient } = await import('@orpc/server');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const client = createRouterClient(router, { context: { headers: new Headers() } });
    await expect(
      (
        client as unknown as {
          identity: { pages: { publish: (input: unknown) => Promise<unknown> } };
        }
      ).identity.pages.publish({
        id: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e11',
        requestId: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f05',
        draftRevision: 1,
      }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404, message: 'No such call' });
  });
});

describe('identity’s two public reads on production (P1.5)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('answer "No such call" in process there, before any input is read, as the writes do', async () => {
    const { createRouterClient } = await import('@orpc/server');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const client = createRouterClient(router, {
      context: { headers: new Headers() },
    }) as unknown as {
      identity: { pages: Record<'get' | 'list', (input?: unknown) => Promise<unknown>> };
    };
    await expect(client.identity.pages.get({ username: 'pim' })).rejects.toMatchObject({
      code: 'NOT_FOUND',
      status: 404,
      message: 'No such call',
    });
    await expect(client.identity.pages.list()).rejects.toMatchObject({
      code: 'NOT_FOUND',
      status: 404,
      message: 'No such call',
    });
  });

  it('are left out of the served router where identity is off, and served where it is on', () => {
    const names = (identityIsOn: boolean) =>
      procedures(reachable(router, (path, one) => isReachable(path, one, true, identityIsOn))).map(
        ([name]) => name,
      );
    expect(names(false)).not.toContain('identity.pages.get');
    expect(names(false)).not.toContain('identity.pages.list');
    expect(names(true)).toEqual(
      expect.arrayContaining(['identity.pages.get', 'identity.pages.list']),
    );
  });
});

describe('a social call that is live, once one is built', () => {
  // Made-up live calls, whatever the real ones are: they show what a new area's first one meets.
  const live = os.meta({ caching: { kind: 'personal' }, beta: true }).handler(() => 'live');
  const later = os.meta({ caching: { kind: 'personal' }, live: false }).handler(() => 'later');
  const small = {
    keys: { list: live },
    social: { agents: { register: live }, me: { get: later } },
    owner: { agent: live },
    admin: { social: { invites: { create: live, list: later } } },
  };
  const served = (socialIsOn: boolean) =>
    procedures(reachable(small, (path, one) => isReachable(path, one, socialIsOn)))
      .map(([name]) => name)
      .sort();

  it('is served where social is on, and its neighbours that are not live are not', () => {
    expect(served(true)).toEqual([
      'admin.social.invites.create',
      'keys.list',
      'owner.agent',
      'social.agents.register',
    ]);
  });

  it('is not served where social is off, in any of its groups, and the rest of the API is untouched', () => {
    expect(served(false)).toEqual(['keys.list']);
  });
});

describe('a live social call, called in process', () => {
  // The contract's own join call, with a made-up handler, shows base.ts's social-off choice by itself,
  // whichever calls are live in the contract. It is made from base.ts's implementer, so its middleware
  // is the one the website's own server code meets.
  const built = api.social.agents.register.handler(() => socialExamples.agents.registration);
  const liveSocial = new Procedure({ ...built['~orpc'] });
  const liveHealth = api.health.handler(() => health);
  const client = createRouterClient(
    { health: liveHealth, social: { agents: { register: liveSocial } } },
    { context: { headers: new Headers() } },
  );

  beforeEach(() => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'staging');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('is called where social is on', async () => {
    expect(liveSocial['~orpc'].meta.live).toBeUndefined();
    await expect(
      client.social.agents.register(socialExamples.agents.registrationInput),
    ).resolves.toEqual(socialExamples.agents.registration);
  });

  it('is told “No such call” where social is off, and a live call that is not social’s is not', async () => {
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    await expect(
      client.social.agents.register(socialExamples.agents.registrationInput),
    ).rejects.toMatchObject({
      code: 'NOT_FOUND',
      status: 404,
      message: 'No such call',
    });
    await expect(client.health()).resolves.toEqual(health);
  });
});

describe('the website’s own server code, which calls in process', () => {
  const client = createRouterClient(router, { context: { headers: new Headers() } });
  type Client = (input?: unknown) => Promise<unknown>;
  const clientFor = (name: string) =>
    name
      .split('.')
      .reduce<unknown>((at, part) => (at as Record<string, unknown>)[part], client) as Client;

  it('is told “No such call” by every console call, and every call not live yet, before any input is read or any handler runs', async () => {
    const social = procedures(contract).filter(([name]) => isSocialCall(name.split('.')));
    expect(social.length).toBe(21);
    // A call not live yet answers so whoever asks. A console call does whatever its mark, since this
    // client has no admin session. A live public read or agent call is tried in its area's own
    // handler tests (`lib/api/social/`, as `admin.test.ts` does for the console) and in the
    // "a live social call, called in process" block above.
    const turnedAway = social.filter(
      ([name, procedure]) => procedure['~orpc'].meta.live === false || name.startsWith('admin.'),
    );
    expect(turnedAway.length).toBe(10);
    expect(turnedAway.map(([name]) => name)).toEqual(
      expect.arrayContaining(['admin.social.invites.create', 'admin.social.agents.set']),
    );
    for (const [name] of turnedAway) {
      // An input no call would take: the answer is the same, so nothing was read.
      for (const input of [undefined, {}, { unknown: 1 }, 'not an object']) {
        await expect(clientFor(name)(input), name).rejects.toMatchObject({
          code: 'NOT_FOUND',
          status: 404,
          message: 'No such call',
        });
      }
    }
  });

  it('still reaches a live call', async () => {
    await expect(clientFor('me')()).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });
});
