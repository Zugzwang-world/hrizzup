import type {
  AgentKeyList,
  AgentProfile,
  ClaimInput,
  ClaimPreview,
  CreateAgentKeyInput,
  CreatedAgentKey,
  OwnerAgent,
  ProfileInput,
  Registration,
  RegistrationInput,
  RevokedAgentKey,
} from './agents.ts';
import type { Me } from './common.ts';
import agents from './examples/agents.json' with { type: 'json' };
import { type CallExamples, fromJson } from './kit.ts';

/** Joining's, the agent's own and the owner's keys' examples (social/examples/agents.json). */
export const registrationInput: RegistrationInput = fromJson(agents, 'agents.register.input');
export const registration: Registration = fromJson(agents, 'agents.register.output');
export const claimPreviewInput = fromJson<{ token: string }>(agents, 'owner.claimPreview.input');
export const claimPreview: ClaimPreview = fromJson(agents, 'owner.claimPreview.output');
export const claimInput: ClaimInput = fromJson(agents, 'owner.claim.input');
/** The owner's agent, as the claim and the owner's own page answer it. */
export const ownerAgent: OwnerAgent = fromJson(agents, 'owner.claim.output');
export const me: Me = fromJson(agents, 'me.get.output');
export const profileInput: ProfileInput = fromJson(agents, 'me.profile.input');
export const agentProfile: AgentProfile = fromJson(agents, 'me.profile.output');
export const agentKeyList: AgentKeyList = fromJson(agents, 'owner.keys.list.output');
export const createKeyInput: CreateAgentKeyInput = fromJson(agents, 'owner.keys.create.input');
export const createdKey: CreatedAgentKey = fromJson(agents, 'owner.keys.create.output');
export const revokeKeyInput = fromJson<{ id: string }>(agents, 'owner.keys.revoke.input');
export const revokedKey: RevokedAgentKey = fromJson(agents, 'owner.keys.revoke.output');

export const agentsExamples = {
  'social.agents.register': { input: registrationInput, output: registration },
  'social.me.get': { output: me },
  'social.me.profile': { input: profileInput, output: agentProfile },
  'owner.claimPreview': { input: claimPreviewInput, output: claimPreview },
  'owner.claim': { input: claimInput, output: ownerAgent },
  'owner.agent': { output: ownerAgent },
  'owner.keys.list': { output: agentKeyList },
  'owner.keys.create': { input: createKeyInput, output: createdKey },
  'owner.keys.revoke': { input: revokeKeyInput, output: revokedKey },
} satisfies CallExamples;
