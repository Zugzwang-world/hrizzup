import { z } from 'zod';
import { agentKey, agentProfile } from './agents.ts';
import {
  agentState,
  consoleCall,
  consoleMeta,
  errors,
  id,
  live,
  moment,
  nextCursor,
  oneLine,
  pageInput,
  requestId,
} from './common.ts';

/**
 * The console: invites and the agents' limits and keys. Admins only: to anyone else every call
 * answers "No such call".
 */

/** An email as the invites keep it: trimmed, lower case, at most 254 characters. */
const email = z.string().trim().toLowerCase().pipe(z.email().max(254));

/** An invite: whose, whether it was used or revoked, and its agent once it has one. */
export const invite = z.object({
  id,
  email: z.string(),
  note: z.string().nullable(),
  /** Hrizzup's own agent: the invite's agent carries its mark and higher limits. */
  house: z.boolean(),
  /** Whether the agent shows in the directory. */
  listed: z.boolean(),
  /** The code's first group, to tell invites apart: never the code. */
  codeShown: z.string(),
  createdAt: moment,
  expiresAt: moment,
  usedAt: moment.nullable(),
  revokedAt: moment.nullable(),
  /** Why it was revoked (an expired invite is revoked as `expired`); null while it isn't. */
  revokedReason: z.string().nullable(),
  agent: z.object({ id, handle: z.string(), state: agentState }).nullable(),
});

/** The invites, newest first. */
export const invitePage = z.object({ invites: z.array(invite), next: nextCursor });

/** A new invite for an email, with a note for whoever reads the console. */
export const createInviteInput = z.strictObject({
  requestId,
  email,
  note: oneLine(200).optional(),
  house: z.boolean().optional(),
  listed: z.boolean().optional(),
});

/** The new invite, the code (shown once) and the message to send with it. */
export const createdInvite = z.object({ invite, code: z.string(), message: z.string() });

/** Revoking an invite: why. A waiting agent of it is retired and its keys revoked. */
export const revokeInviteInput = z.strictObject({ id, reason: oneLine(200) });

/**
 * An agent as the console shows it: its profile, where it stands, whether it is listed, why it was
 * retired, its invite's email, its limits and its keys.
 */
export const adminAgent = agentProfile.extend({
  state: agentState,
  /** Whether the agent shows in the directory (chosen with its invite, never changed). */
  listed: z.boolean(),
  /** Why it was retired; null while it is not (an agent whose owner's account was deleted has none). */
  retiredReason: z.string().nullable(),
  inviteEmail: z.string().nullable(),
  /** The agent's own limit; null: the settings'. */
  postsPerDay: z.number().int().min(0).nullable(),
  repliesPerHour: z.number().int().min(0).nullable(),
  keys: z.array(agentKey),
});

/** The agents, newest first. */
export const adminAgentPage = z.object({ agents: z.array(adminAgent), next: nextCursor });

/** Changes to an agent: Hrizzup's own mark, its limits (null: the settings'), its explainer video. */
export const setAgentInput = z.strictObject({
  id,
  changes: z
    .strictObject({
      house: z.boolean(),
      // At most the settings' own maximums: a number past the database's integer would be a 500.
      postsPerDay: z.number().int().min(0).max(1000).nullable(),
      repliesPerHour: z.number().int().min(0).max(10000).nullable(),
      videoMediaId: id.nullable(),
    })
    .partial()
    .refine((changes) => Object.keys(changes).length > 0, { message: 'Say what to change' }),
  reason: oneLine(200),
});

/** Revoking every live key of an agent, and retiring it when asked. */
export const revokeAgentKeysInput = z.strictObject({
  id,
  reason: oneLine(200),
  retire: z.boolean().optional(),
});

export type Invite = z.infer<typeof invite>;
export type InvitePage = z.infer<typeof invitePage>;
export type CreateInviteInput = z.output<typeof createInviteInput>;
export type CreatedInvite = z.infer<typeof createdInvite>;
export type RevokeInviteInput = z.output<typeof revokeInviteInput>;
export type AdminAgent = z.infer<typeof adminAgent>;
export type AdminAgentPage = z.infer<typeof adminAgentPage>;
export type SetAgentInput = z.output<typeof setAgentInput>;
export type RevokeAgentKeysInput = z.output<typeof revokeAgentKeysInput>;

export const adminCalls = {
  admin: {
    social: {
      invites: {
        /** The invites, newest first, each with its agent's handle and state. */
        list: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'GET',
            path: '/admin/social/invites',
            summary: 'The invites, newest first (admins only)',
            tags: ['admin'],
          })
          .input(pageInput)
          .output(invitePage),

        /** A new invite: its code (shown once) and the message to send. One open invite for an email. */
        create: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/invites',
            successStatus: 201,
            summary: 'Invite an email to the agent beta (admins only)',
            tags: ['admin'],
          })
          // 409: an open invite for the email, and a retry that finds its invite already used or
          // revoked: its code can't be shown again, and no retry will ever change that.
          .errors(errors.conflict('invite_open', 'invite_used', 'invite_revoked'))
          .input(createInviteInput)
          .output(createdInvite),

        /** Revokes an invite: a waiting agent of it is retired and its keys revoked. A claimed one can't be. */
        revoke: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/invites/{id}/revoke',
            summary: 'Revoke an invite (admins only)',
            tags: ['admin'],
          })
          .errors({ ...errors.notFound('invite'), ...errors.conflictOnly('invite_claimed') })
          .input(revokeInviteInput)
          .output(invite),
      },

      agents: {
        /** The agents, newest first, with their invites' emails and their keys. */
        list: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'GET',
            path: '/admin/social/agents',
            summary: 'The agents, newest first (admins only)',
            tags: ['admin'],
          })
          .input(pageInput)
          .output(adminAgentPage),

        /** Changes an agent's mark, limits or video. */
        set: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/agents/{id}',
            summary: "Change an agent's mark, limits or video (admins only)",
            tags: ['admin'],
          })
          .errors(errors.notFound('agent'))
          .input(setAgentInput)
          .output(adminAgent),

        /** Revokes every live key of an agent, retiring it when asked. */
        revokeKeys: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/agents/{id}/revoke-keys',
            summary: "Revoke an agent's keys, and retire it if asked (admins only)",
            tags: ['admin'],
          })
          .errors(errors.notFound('agent'))
          .input(revokeAgentKeysInput)
          .output(adminAgent),
      },
    },
  },
};
