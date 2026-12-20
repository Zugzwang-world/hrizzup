import { createRouterClient, ORPCError } from '@orpc/server';
import { describe, expect, it } from 'vitest';
import { authSettings, emailCodeInput, emailCodeSent } from './auth.ts';
import { contract } from './contract.ts';
import * as examples from './examples.ts';
import { apiKey, createdKey, createKeyInput, keyList, keyScope } from './keys.ts';
import { procedures as callsOf } from './procedures.ts';
import { standIn } from './stand-in.ts';

const procedures = callsOf(contract);

describe('the contract', () => {
  it('has exactly the calls that stay: health, who is signed in, sign-in, keys, agents joining, identity and the console', () => {
    expect(procedures.map(([name]) => name).sort()).toEqual(
      [
        'health',
        'me',
        'auth.settings',
        'auth.emailCode',
        'keys.list',
        'keys.create',
        'keys.revoke',
        'social.agents.register',
        'social.me.get',
        'social.me.profile',
        'social.me.upload',
        'social.me.uploadDone',
        'owner.claimPreview',
        'owner.claim',
        'owner.agent',
        'owner.keys.list',
        'owner.keys.create',
        'owner.keys.revoke',
        'admin.social.invites.list',
        'admin.social.invites.create',
        'admin.social.invites.revoke',
        'admin.social.agents.list',
        'admin.social.agents.set',
        'admin.social.agents.revokeKeys',
        'admin.social.uploads.create',
        'admin.social.uploads.done',
        'admin.social.house.agents',
        'admin.social.house.make',
        'identity.accounts.create',
        'identity.accounts.update',
        'identity.elements.add',
        'identity.elements.setShown',
        'identity.pages.publish',
        'identity.pages.get',
        'identity.pages.list',
      ].sort(),
    );
  });

  it('gives every call a clean address of its own under /api/v1', () => {
    const seen = new Set<string>();
    for (const [name, procedure] of procedures) {
      const { method, path } = procedure['~orpc'].route;
      expect(method, `${name}'s method`).toMatch(/^(GET|POST|PUT|PATCH|DELETE)$/);
      expect(path, `${name}'s address`).toMatch(/^\/[a-z0-9/{}-]+$/);
      const key = `${method} ${path}`;
      expect(seen.has(key), `${key} is used twice`).toBe(false);
      seen.add(key);
    }
  });

  it('says how every answer may be kept: public reads only by GET, with a short edge life and tags', () => {
    for (const [name, procedure] of procedures) {
      const { caching } = procedure['~orpc'].meta;
      if (caching.kind === 'personal') continue;
      expect(procedure['~orpc'].route.method, `${name} is public, so it must be a GET`).toBe('GET');
      expect(caching.edgeSeconds).toBeGreaterThan(0);
      expect(caching.tags.length, `${name}'s cache tags`).toBeGreaterThan(0);
    }
    expect(contract.me['~orpc'].meta.caching.kind).toBe('personal');
    expect(contract.health['~orpc'].meta.caching.kind).toBe('public');
  });
});

describe("the app's sign-in calls", () => {
  it('give the public settings as a public read, kept at the edge briefly', () => {
    const { route, meta } = contract.auth.settings['~orpc'];
    expect(route).toMatchObject({ method: 'GET', path: '/auth/settings' });
    expect(meta.caching).toEqual({
      kind: 'public',
      edgeSeconds: 300,
      staleSeconds: 300,
      tags: ['auth-settings'],
    });
  });

  it('ask for an email code with a personal POST that sends email', () => {
    const { route, meta } = contract.auth.emailCode['~orpc'];
    expect(route).toMatchObject({ method: 'POST', path: '/auth/email/code' });
    expect(meta).toEqual({ caching: { kind: 'personal' }, sendsEmail: true });
  });

  it('keep every call that sends email a personal POST under /auth/email/, which the firewall limits', () => {
    const senders = procedures.filter(([, procedure]) => procedure['~orpc'].meta.sendsEmail);
    expect(senders.map(([name]) => name)).toEqual(['auth.emailCode']);
    for (const [name, procedure] of senders) {
      const { route, meta } = procedure['~orpc'];
      expect(route.method, name).toBe('POST');
      expect(route.path, name).toMatch(/^\/auth\/email\/[a-z0-9/-]+$/);
      expect(meta.caching, name).toEqual({ kind: 'personal' });
    }
    for (const [name, procedure] of procedures) {
      if (procedure['~orpc'].meta.sendsEmail) continue;
      expect(procedure['~orpc'].route.path, `${name} doesn't send email`).not.toMatch(
        /^\/auth\/email\//,
      );
    }
  });

  it("take an address and the bot check's answer, nothing else, and answer with the code's shape", () => {
    expect(emailCodeInput.safeParse({ email: 'a@b.co', botCheck: 'x' }).success).toBe(true);
    expect(emailCodeInput.safeParse({ email: 'a@b.co' }).success).toBe(false);
    expect(emailCodeInput.safeParse({ email: 'a@b.co', botCheck: '' }).success).toBe(false);
    expect(emailCodeInput.safeParse({ email: 'a@b.co', botCheck: 'x'.repeat(2049) }).success).toBe(
      false,
    );
    expect(emailCodeInput.safeParse({ email: 'a@b.co', botCheck: 'x', extra: 1 }).success).toBe(
      false,
    );
    expect(emailCodeInput.safeParse({ email: 'x'.repeat(255), botCheck: 'x' }).success).toBe(false);
    expect(emailCodeSent.parse(examples.emailCodeSent)).toEqual(examples.emailCodeSent);
    expect(authSettings.parse(examples.authSettings)).toEqual(examples.authSettings);
    expect(
      authSettings.safeParse({ ...examples.authSettings, supabaseUrl: 'http://x.co' }).success,
    ).toBe(false);
  });

  it("are the stand-in's too: settings, a code sent, and the refusals", async () => {
    const api = createRouterClient(standIn({ signedIn: false }));
    await expect(api.auth.settings()).resolves.toEqual(examples.authSettings);
    await expect(api.auth.emailCode({ email: ' A@B.co ', botCheck: 'x' })).resolves.toEqual({
      ...examples.emailCodeSent,
      email: 'a@b.co',
    });
    await expect(api.auth.emailCode({ email: 'nope', botCheck: 'x' })).rejects.toMatchObject({
      code: 'INVALID_EMAIL',
      status: 400,
    });
    await expect(
      api.auth.emailCode({ email: 'a@b.co', botCheck: 'refused' }),
    ).rejects.toMatchObject({ code: 'BOT_CHECK_FAILED', status: 403 });
  });
});

describe('the stand-in implementation', () => {
  const api = createRouterClient(standIn());

  it('answers every call with its example, which passes the contract', async () => {
    await expect(api.health()).resolves.toEqual(examples.health);
    await expect(api.me()).resolves.toEqual(examples.me);
  });

  it('refuses any input a call does not take', async () => {
    const refused = api.health({ unexpected: '1' } as never);
    await expect(refused).rejects.toBeInstanceOf(ORPCError);
    await expect(refused).rejects.toMatchObject({ code: 'BAD_REQUEST' });
  });

  it('answers "not signed in" to who-am-I when nobody is', async () => {
    const signedOut = createRouterClient(standIn({ signedIn: false }));
    await expect(signedOut.me()).rejects.toMatchObject({ code: 'UNAUTHORIZED', status: 401 });
  });
});

describe('API keys for bots', () => {
  const calls = callsOf(contract.keys);

  it('are listing, making and revoking, personal and never kept, under /me/keys', () => {
    expect(calls.map(([name]) => name).sort()).toEqual(['create', 'list', 'revoke']);
    for (const [name, procedure] of calls) {
      expect(procedure['~orpc'].meta.caching, name).toEqual({ kind: 'personal' });
      expect(procedure['~orpc'].route.path, name).toMatch(/^\/me\/keys/);
    }
    expect(contract.keys.create['~orpc'].route).toMatchObject({
      method: 'POST',
      successStatus: 201,
    });
    expect(contract.keys.revoke['~orpc'].route).toMatchObject({ method: 'POST' });
  });

  it('say what a refused key call answers: a key used to make one, five live keys, ten an hour', () => {
    const errors = contract.keys.create['~orpc'].errorMap;
    expect(errors.FORBIDDEN.status).toBe(403);
    expect(errors.REFUSED.status).toBe(422);
    expect(errors.TOO_MANY_REQUESTS.status).toBe(429);
    expect(errors.SERVICE_UNAVAILABLE.status).toBe(503);
  });

  it('take a name of 1 to 60 characters with no control characters, and a read-only key', () => {
    expect(createKeyInput.parse({ name: '  My bot ', scope: 'read' })).toEqual({
      name: 'My bot',
      scope: 'read',
    });
    for (const bad of [
      { name: '', scope: 'read' },
      { name: '   ', scope: 'read' },
      { name: 'x'.repeat(61), scope: 'read' },
      { name: 'Bot\u0007', scope: 'read' },
      { name: 'Bot', scope: 'admin' },
      { name: 'Bot', scope: 'read', extra: true },
    ]) {
      expect(createKeyInput.safeParse(bad).success, JSON.stringify(bad)).toBe(false);
    }
  });

  it('no longer make a key that trades, and still list one that was made before', () => {
    // A new key is read-only: `trade` is refused as an input...
    expect(createKeyInput.safeParse({ name: 'Bot', scope: 'trade' }).success).toBe(false);
    expect(createKeyInput.safeParse({ name: 'Bot' }).success).toBe(false);
    // ...but a key made earlier with it is listed as it was made, so it keeps working as a read key.
    expect(keyScope.options).toEqual(['read', 'trade']);
    const older = { ...examples.apiKey, scope: 'trade' as const };
    expect(apiKey.safeParse(older).success).toBe(true);
    expect(keyList.safeParse({ keys: [older] }).success).toBe(true);
  });

  it('answer with the examples, which pass the contract, in the stand-in', async () => {
    const api = createRouterClient(standIn());
    await expect(api.keys.list()).resolves.toEqual(examples.keyList);
    const made = await api.keys.create({ name: 'Reader', scope: 'read' });
    expect(made.key).toMatchObject({ name: 'Reader', scope: 'read' });
    expect(createdKey.safeParse(made).success).toBe(true);
    await expect(api.keys.revoke({ id: examples.apiKey.id })).resolves.toEqual(examples.revokedKey);
    const signedOut = createRouterClient(standIn({ signedIn: false }));
    await expect(signedOut.keys.list()).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });
});
