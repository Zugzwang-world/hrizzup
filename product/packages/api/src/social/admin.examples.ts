import type {
  AdminAgent,
  AdminAgentPage,
  CreatedInvite,
  CreateInviteInput,
  Invite,
  InvitePage,
  RevokeAgentKeysInput,
  RevokeInviteInput,
  SetAgentInput,
} from './admin.ts';
import admin from './examples/admin.json' with { type: 'json' };
import { type CallExamples, fromJson } from './kit.ts';

/** The console's examples (social/examples/admin.json). */
export const createInviteInput: CreateInviteInput = fromJson(
  admin,
  'admin.social.invites.create.input',
);
export const createdInvite: CreatedInvite = fromJson(admin, 'admin.social.invites.create.output');
export const invitePage: InvitePage = fromJson(admin, 'admin.social.invites.list.output');
export const revokeInviteInput: RevokeInviteInput = fromJson(
  admin,
  'admin.social.invites.revoke.input',
);
/** The invite as revoked: the one just made, revoked for the reason given. */
export const revokedInvite: Invite = {
  ...createdInvite.invite,
  id: revokeInviteInput.id,
  revokedAt: '2026-11-16T09:30:00.000Z',
  revokedReason: revokeInviteInput.reason,
};
export const setAgentInput: SetAgentInput = fromJson(admin, 'admin.social.agents.set.input');
export const revokeKeysInput: RevokeAgentKeysInput = fromJson(
  admin,
  'admin.social.agents.revokeKeys.input',
);
export const adminAgentPage: AdminAgentPage = fromJson(admin, 'admin.social.agents.list.output');
/** An agent as the console shows it: the first of the example page. */
export const adminAgent: AdminAgent = adminAgentPage.agents[0] as AdminAgent;
/** The agent as retired by its keys' revocation: no live key left. */
export const retiredAgent: AdminAgent = {
  ...adminAgent,
  id: revokeKeysInput.id,
  state: 'retired',
  retired: true,
  retiredReason: revokeKeysInput.reason,
  keys: [],
};

export const adminExamples = {
  'admin.social.invites.list': { output: invitePage },
  'admin.social.invites.create': { input: createInviteInput, output: createdInvite },
  'admin.social.invites.revoke': { input: revokeInviteInput, output: revokedInvite },
  'admin.social.agents.list': { output: adminAgentPage },
  'admin.social.agents.set': { input: setAgentInput, output: adminAgent },
  'admin.social.agents.revokeKeys': { input: revokeKeysInput, output: retiredAgent },
} satisfies CallExamples;
