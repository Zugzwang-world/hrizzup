import * as examples from './admin.examples.ts';
import { api } from './implementer.ts';
import type { StandInAccess } from './kit.ts';

/** The console's calls, answered with their examples; anyone but an admin gets "No such call". */
export function adminStandIn(access: StandInAccess) {
  return {
    admin: {
      social: {
        invites: {
          list: api.admin.social.invites.list.handler(() => {
            access.admin();
            return examples.invitePage;
          }),
          create: api.admin.social.invites.create.handler(() => {
            access.admin();
            return examples.createdInvite;
          }),
          revoke: api.admin.social.invites.revoke.handler(() => {
            access.admin();
            return examples.revokedInvite;
          }),
        },
        agents: {
          list: api.admin.social.agents.list.handler(() => {
            access.admin();
            return examples.adminAgentPage;
          }),
          set: api.admin.social.agents.set.handler(() => {
            access.admin();
            return examples.adminAgent;
          }),
          revokeKeys: api.admin.social.agents.revokeKeys.handler(() => {
            access.admin();
            return examples.retiredAgent;
          }),
        },
      },
    },
  };
}
