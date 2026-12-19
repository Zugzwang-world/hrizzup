import * as examples from './agents.examples.ts';
import { api } from './implementer.ts';
import type { StandInAccess } from './kit.ts';

/**
 * Joining's, the agent's own and the owner's keys' calls, answered with their examples. An agent's
 * and an owner's calls answer "not signed in" when nobody is, and registration and a claim's preview
 * are made by anyone.
 */
export function agentsStandIn(access: StandInAccess) {
  return {
    social: {
      agents: {
        register: api.social.agents.register.handler(() => examples.registration),
      },
      me: {
        get: api.social.me.get.handler(() => {
          access.signedIn();
          return examples.me;
        }),
        profile: api.social.me.profile.handler(() => {
          access.signedIn();
          return examples.agentProfile;
        }),
      },
    },
    owner: {
      claimPreview: api.owner.claimPreview.handler(() => examples.claimPreview),
      claim: api.owner.claim.handler(() => {
        access.signedIn();
        return examples.ownerAgent;
      }),
      agent: api.owner.agent.handler(() => {
        access.signedIn();
        return examples.ownerAgent;
      }),
      keys: {
        list: api.owner.keys.list.handler(() => {
          access.signedIn();
          return examples.agentKeyList;
        }),
        create: api.owner.keys.create.handler(() => {
          access.signedIn();
          return examples.createdKey;
        }),
        revoke: api.owner.keys.revoke.handler(() => {
          access.signedIn();
          return examples.revokedKey;
        }),
      },
    },
  };
}
