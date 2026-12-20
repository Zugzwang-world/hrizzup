import { implement, ORPCError } from '@orpc/server';
import { contract } from './contract.ts';
import * as examples from './examples.ts';
import { identityStandIn } from './identity/stand-in.ts';
import { socialStandIn } from './social/stand-in.ts';

/**
 * A stand-in implementation of the whole contract that answers with the example answers
 * (examples.ts): for screens built before their back end, and for tests. `signedIn: false` makes
 * `me`, the keys and the agent's own calls answer as when nobody is signed in; `admin: false` makes
 * the console's calls answer as they do for anyone but an admin ("No such call").
 */
export function standIn(options: { signedIn?: boolean; admin?: boolean } = {}) {
  const api = implement(contract);
  const signedIn = options.signedIn !== false;
  const admin = signedIn && options.admin !== false;
  const social = socialStandIn({ signedIn, admin });
  const identity = identityStandIn({ signedIn });

  /** The keys need someone signed in. */
  const asPerson = () => {
    if (!signedIn) throw new ORPCError('UNAUTHORIZED', { message: 'Not signed in' });
  };

  return api.router({
    health: api.health.handler(() => examples.health),
    auth: {
      settings: api.auth.settings.handler(() => examples.authSettings),
      emailCode: api.auth.emailCode.handler(({ input }) => {
        // As the real call: an answer the bot check refuses is refused; the stand-in takes any other.
        if (input.botCheck === 'refused') {
          throw new ORPCError('BOT_CHECK_FAILED', {
            status: 403,
            message: "The bot check didn't pass",
          });
        }
        const email = input.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new ORPCError('INVALID_EMAIL', {
            status: 400,
            message: 'Not a valid email address',
          });
        }
        return { ...examples.emailCodeSent, email };
      }),
    },
    me: api.me.handler(() => {
      if (!signedIn) throw new ORPCError('UNAUTHORIZED');
      return examples.me;
    }),
    social: social.social,
    owner: social.owner,
    identity: identity.identity,
    keys: {
      list: api.keys.list.handler(() => {
        asPerson();
        return examples.keyList;
      }),
      create: api.keys.create.handler(({ input }) => {
        asPerson();
        return {
          ...examples.createdKey,
          key: { ...examples.createdKey.key, name: input.name, scope: input.scope },
        };
      }),
      revoke: api.keys.revoke.handler(({ input }) => {
        asPerson();
        if (input.id !== examples.apiKey.id) {
          throw new ORPCError('NOT_FOUND', { message: 'No such live key of yours' });
        }
        return examples.revokedKey;
      }),
    },
    admin: {
      social: social.admin.social,
    },
  });
}
