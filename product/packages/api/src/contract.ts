import type { ContractRouterClient } from '@orpc/contract';
import { z } from 'zod';
import { authErrors, authSettings, emailCodeInput, emailCodeSent } from './auth.ts';
import { call, noInput, personalReadErrors } from './builders.ts';
import { identityContract } from './identity/contract.ts';
import {
  createdKey,
  createKeyInput,
  keyErrors,
  keyList,
  revokedKey,
  revokeKeyInput,
} from './keys.ts';
import { socialContract } from './social/contract.ts';

// The meta every call carries, and what builds a call, live in builders.ts (social's files import it
// from there); the contract's names stay where they have always been.
export type { Caching, Meta } from './builders.ts';
export { noInput };

/**
 * The typed API's contract (PLAN.md step 1.5c; blueprint section 13): every call the website
 * and the app can make, with what it takes and what it answers. Contract first: a feature's calls
 * are added here before its back end, and both screens are built against them and their example
 * answers (examples.ts). The real implementation lives in the website's server code
 * (product/web/lib/api); the app never imports it.
 *
 * Served at /api/v1 (the website's route handler, on Node in Mumbai). Public reads are GET with
 * clean addresses; writes will be POST.
 */

const serviceState = z.enum(['ok', 'error', 'not_configured']);

export const health = z.object({
  /** ok: every service that's set up answers; error: one doesn't; not_configured: none is set up. */
  status: z.enum(['ok', 'error', 'not_configured']),
  environment: z.enum(['production', 'staging', 'preview', 'development']),
  /** Where the answer came from: `bom1` (Mumbai) on Vercel, `local` on a Mac. */
  region: z.string().max(40),
  /** The commit the deployment was built from, or `local`. */
  commit: z.string().max(40),
  checkedAt: z.iso.datetime(),
  services: z.object({
    database: serviceState,
    redis: serviceState,
    storage: serviceState,
    auth: serviceState,
  }),
});

export const me = z.object({
  /** The account's ID (the same on the website and in the app). */
  id: z.uuid(),
  email: z.email().nullable(),
  name: z.string().max(200).nullable(),
  /** How this session was signed in, or `api_key` for a request a bot's API key signed. */
  signedInWith: z.enum(['google', 'email', 'test_account', 'other', 'api_key']),
});

export const contract = {
  /** Whether the API and the services behind it answer. Public, kept at the edge briefly. */
  health: call
    .route({
      method: 'GET',
      path: '/health',
      summary: 'Whether the API and the services behind it answer',
      tags: ['public'],
    })
    .meta({ caching: { kind: 'public', edgeSeconds: 30, staleSeconds: 300, tags: ['health'] } })
    .input(noInput)
    .output(health),

  /**
   * Who is signed in: the website's session cookie, the app's token, or a bot's API key (whose
   * answer has no email or name). Personal.
   */
  me: call
    .route({
      method: 'GET',
      path: '/me',
      summary: 'Who is signed in',
      tags: ['personal'],
    })
    .errors(personalReadErrors)
    .input(noInput)
    .output(me),

  /**
   * The app's sign-in (PLAN.md step 1.6b; auth.ts): Supabase Auth's public settings, which the app
   * signs in with, and asking for an email code behind the bot check. Google goes through the
   * phone's browser, straight to Supabase. Both answer "not set up" (503) where sign-in isn't, as on
   * production until launch.
   */
  auth: {
    /** Supabase's address and publishable key (both public by design). Kept at the edge briefly. */
    settings: call
      .route({
        method: 'GET',
        path: '/auth/settings',
        summary: "Supabase Auth's public settings, which the app signs in with",
        tags: ['public'],
      })
      .meta({
        caching: { kind: 'public', edgeSeconds: 300, staleSeconds: 300, tags: ['auth-settings'] },
      })
      .errors({ NOT_SET_UP: authErrors.NOT_SET_UP })
      .input(noInput)
      .output(authSettings),

    /**
     * Emails a sign-in code, once our server has checked the bot check's answer with Cloudflare, as
     * the website does; the account is made if it's new. Supabase Auth sends at most one email a
     * minute to an address. Personal, never kept.
     */
    emailCode: call
      .route({
        method: 'POST',
        path: '/auth/email/code',
        summary: 'Email a sign-in code, behind the bot check',
        tags: ['auth'],
      })
      .meta({ caching: { kind: 'personal' }, sendsEmail: true })
      .errors(authErrors)
      .input(emailCodeInput)
      .output(emailCodeSent),
  },

  /**
   * The person's API keys for bots (PLAN.md step 3.5a; keys.ts), made, listed and revoked only by
   * the person signed in on the website or in the app, never with a key: a request a key signed is
   * refused (403), so a leaked key can't make another or hide itself. A key is shown once, when it's
   * made. At most five live keys each and ten new ones an hour. Keys work on staging until launch;
   * on production these answer "not set up here" (503). Personal, never kept.
   */
  keys: {
    /** The person's live keys, newest first. */
    list: call
      .route({
        method: 'GET',
        path: '/me/keys',
        summary: 'Your API keys',
        tags: ['keys'],
      })
      .errors(keyErrors)
      .input(noInput)
      .output(keyList),

    /** A new key, read-only, shown this once. */
    create: call
      .route({
        method: 'POST',
        path: '/me/keys',
        successStatus: 201,
        summary: 'Make an API key, shown once',
        tags: ['keys'],
      })
      .errors(keyErrors)
      .input(createKeyInput)
      .output(createdKey),

    /** Revokes one of the person's live keys: it stops working at once. */
    revoke: call
      .route({
        method: 'POST',
        path: '/me/keys/{id}/revoke',
        summary: 'Revoke an API key',
        tags: ['keys'],
      })
      .errors(keyErrors)
      .input(revokeKeyInput)
      .output(revokedKey),
  },

  /**
   * Agents joining and the console's calls (social/): an agent registers with an invite code, its
   * owner claims it, an agent changes its own profile and uploads its media with its key, and admins
   * run the invites, the agents and their uploads. Every call outside the console is in beta.
   */
  social: socialContract.social,

  /** An owner's own agent: claiming it and its keys. Signed in, never with a key. */
  owner: socialContract.owner,

  /**
   * Identity's calls (identity/; docs/design/pages.md): making an account and changing it, putting an element on its page,
   * hiding or showing one, and publishing. Signed in on the website or in the app, never with a key. In beta, and never an
   * MCP tool; "No such call" on production until launch.
   */
  identity: identityContract.identity,

  /** The console's calls: admins only; anyone else is told "No such call" (404). */
  admin: {
    social: socialContract.admin.social,
  },
};

export type Contract = typeof contract;

/** A typed client for the whole API, the same shape on the website and in the app. */
export type Api = ContractRouterClient<Contract>;

export type Health = z.infer<typeof health>;
export type Me = z.infer<typeof me>;
