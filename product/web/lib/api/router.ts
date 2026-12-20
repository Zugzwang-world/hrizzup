import { currentCommit, currentEnvironment, currentRegion } from '@/lib/env.ts';
import {
  checkAuth,
  checkDatabase,
  checkRedis,
  checkStorage,
  type ServiceResult,
} from '@/lib/health/checks.ts';
import { appAuthSettings, appEmailCode } from './auth.ts';
import { api } from './base.ts';
import { identityRoutes } from './identity.ts';
import { createKey, keysSetUp, listKeys, revokeKey } from './keys.ts';
import { databasePool, person, withinReadLimit } from './person.ts';
import { socialRoutes } from './social/index.ts';

const state = (result: ServiceResult) => result.status;

/**
 * Every call's handler. The health check's, the person's own and the keys' are here; social's come
 * one file to an area (`social/<area>.ts`), joined in `social/index.ts`.
 */
export const router = api.router({
  health: api.health.handler(async () => {
    const [database, redis, storage, auth] = await Promise.all([
      checkDatabase(),
      checkRedis(),
      checkStorage(),
      checkAuth(),
    ]);
    const services = {
      database: state(database),
      redis: state(redis),
      storage: state(storage),
      auth: state(auth),
    };
    const states = Object.values(services);
    return {
      status: states.includes('error') ? 'error' : states.includes('ok') ? 'ok' : 'not_configured',
      environment: currentEnvironment(),
      region: currentRegion(),
      commit: currentCommit(),
      checkedAt: new Date().toISOString(),
      services,
    };
  }),

  me: api.me.handler(async ({ context }) => {
    const user = await person(context.headers, 'read');
    await withinReadLimit(user, context.resHeaders);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      signedInWith: user.key
        ? 'api_key'
        : user.testAccount
          ? 'test_account'
          : user.provider === 'google'
            ? 'google'
            : user.provider === 'email'
              ? 'email'
              : 'other',
    };
  }),

  auth: {
    settings: api.auth.settings.handler(() => appAuthSettings()),
    emailCode: api.auth.emailCode.handler(({ context, input }) => appEmailCode(context, input)),
  },

  // Social's calls: one file to an area (social/index.ts).
  social: socialRoutes.social,
  owner: socialRoutes.owner,

  // Identity's calls: signed in, never with a key (identity.ts).
  identity: identityRoutes.identity,

  // The keys' calls need a signed-in session, never a key (person(…, 'session')).
  keys: {
    list: api.keys.list.handler(async ({ context }) => {
      keysSetUp();
      const user = await person(context.headers, 'session');
      return listKeys(databasePool(), user.id);
    }),
    create: api.keys.create.handler(async ({ context, input }) => {
      keysSetUp();
      const user = await person(context.headers, 'session');
      return createKey(databasePool(), user.id, input);
    }),
    revoke: api.keys.revoke.handler(async ({ context, input }) => {
      keysSetUp();
      const user = await person(context.headers, 'session');
      return revokeKey(databasePool(), user.id, input.id);
    }),
  },

  admin: {
    social: socialRoutes.admin.social,
  },
});
