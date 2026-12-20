import { z } from 'zod';
import { type Caching, call, type Meta } from '../builders.ts';
import { errors, id, moment, oneLineByCodePoints, requestId } from '../social/common.ts';

/**
 * Identity's calls (docs/design/pages.md, section 6; P1.4a): making and changing an account, putting an element on its
 * page, hiding or showing one, and publishing. Every one is a POST made signed in on the website or in the app, never with
 * a key (a key is 403 `key`), in beta, and never an MCP tool. Each write takes a request ID, which the database keeps with
 * its answer, so a retry makes nothing twice. Each answers `publicPage`: whether what visitors see changed, and so whether
 * the edge's copy of the page was cleared at once.
 *
 * The shapes below are the only definition of what each call takes and answers. The website's handlers
 * (`product/web/lib/identity/`) build every answer field by field from the database's, so nothing the database adds later
 * reaches a caller before the contract says so.
 */

// ---------------------------------------------------------------------------------------------
// Shapes
// ---------------------------------------------------------------------------------------------

/** What an account is: a person, a business or an organisation. */
export const accountKind = z.enum(['person', 'business', 'organisation']);

/**
 * A username as a caller types it: 1 to 64 characters. The website trims it and lower-cases it, and refuses one that
 * isn't a username's shape (3 to 30 lower-case letters, digits and underscores, with a letter, and no underscore at
 * either end or twice in a row) with a 400; the database says whether it is reserved or taken.
 */
export const usernameInput = z
  .string()
  .min(1, 'Must not be empty')
  .max(64, 'At most 64 characters')
  .describe(
    'The address of the account, hrizzup.com/<username>: 3 to 30 lower-case letters, digits and underscores, with a letter',
  );

/** An account's display name: one line, 1 to 80 characters, counted as the database counts them (code points). */
export const displayName = oneLineByCodePoints(80);

/** An account as every identity call answers it. */
export const account = z.object({
  id,
  kind: accountKind,
  username: z.string(),
  displayName: z.string(),
  listed: z.boolean(),
  claimed: z.boolean(),
  createdAt: moment,
});

/**
 * What visitors see after a write: `updated` (the change is on the public page now: its copies at the edge were
 * cleared), `within_an_hour` (the edge didn't take the clearing: every copy still ends within the hour) and
 * `unchanged` (nothing visitors see changed, so nothing was cleared).
 */
export const publicPage = z.enum(['updated', 'within_an_hour', 'unchanged']);

/** The kinds of element a page takes today: for you (never on the public page) or for visitors. */
export const elementKind = z.enum(['for_you', 'for_visitors']);

/** An element's settings: `{ tokens, slots }`, checked against the element's own record before the database sees them. */
export const elementSettings = z
  .record(z.string(), z.unknown())
  .describe("An element's settings, {tokens, slots}, checked against the element's own record");

const draftRevision = z.number().int().min(0);

export const createAccountInput = z.strictObject({
  requestId,
  kind: accountKind,
  username: usernameInput,
  displayName,
});

export const createdAccount = z.object({
  account,
  role: z.literal('owner'),
  page: z.object({ id }),
  rootLink: z.object({ id }),
  publicPage,
});

export const updateAccountInput = z
  .strictObject({
    id,
    requestId,
    displayName: displayName.optional(),
    listed: z.boolean().optional(),
  })
  .refine((input) => input.displayName !== undefined || input.listed !== undefined, {
    message: 'Change at least one of displayName and listed',
  });

export const updatedAccount = z.object({ account, publicPage });

export const addElementInput = z.strictObject({
  /** The page's ID (in the address). */
  id,
  requestId,
  /** The element's key, such as `content/about-me-card`. */
  element: z.string().min(1).max(100),
  version: z.number().int().min(1).max(9999),
  kind: elementKind,
  settings: elementSettings,
  /** The link (view) to put it on: the page's root link when not sent. */
  linkId: id.optional(),
  /** The element it goes before on that link: last when not sent. */
  beforeElementId: id.optional(),
});

export const addedElement = z.object({
  element: z.object({ id, revision: z.number().int().min(1) }),
  placement: z.object({ linkId: id, position: z.number().int().min(0) }),
  page: z.object({ draftRevision }),
  publicPage,
});

export const setShownInput = z.strictObject({
  /** The element's ID (in the address). */
  id,
  requestId,
  shown: z.boolean(),
});

export const shownElement = z.object({
  element: z.object({ id, shown: z.boolean() }),
  publicPage,
});

export const publishInput = z.strictObject({
  /** The page's ID (in the address). */
  id,
  requestId,
  /** The draft revision the caller last saw: a draft someone changed since is 409 `stale_draft`. */
  draftRevision,
});

export const publishedPage = z.object({
  version: z.object({ number: z.number().int().min(1), publishedAt: moment }),
  /** True when the draft makes the live version again: nothing was published. */
  unchanged: z.boolean(),
  publicPage,
});

export type AccountKind = z.infer<typeof accountKind>;
export type Account = z.infer<typeof account>;
export type PublicPage = z.infer<typeof publicPage>;
export type ElementKind = z.infer<typeof elementKind>;
export type CreateAccountInput = z.output<typeof createAccountInput>;
export type CreatedAccount = z.infer<typeof createdAccount>;
export type UpdateAccountInput = z.output<typeof updateAccountInput>;
export type UpdatedAccount = z.infer<typeof updatedAccount>;
export type AddElementInput = z.output<typeof addElementInput>;
export type AddedElement = z.infer<typeof addedElement>;
export type SetShownInput = z.output<typeof setShownInput>;
export type ShownElement = z.infer<typeof shownElement>;
export type PublishInput = z.output<typeof publishInput>;
export type PublishedPage = z.infer<typeof publishedPage>;

// ---------------------------------------------------------------------------------------------
// The kind of call every identity call is
// ---------------------------------------------------------------------------------------------

const personal: Caching = { kind: 'personal' };

/**
 * What every identity call carries as a call of the contract: kept by no one, in beta, and never an MCP tool (a key
 * can't make these calls, so a tool for an AI client would only ever be refused).
 */
export const identityMeta: Meta = { caching: personal, beta: true, mcp: false };

/**
 * The call every identity call is made from: signed in on the website or in the app, never with a key. 401 for nobody
 * signed in, 403 for a key (`data.reason: key`) or for a role that may not do it (`role`), and 429 past a limit.
 */
export const identityCall = call.meta(identityMeta).errors({
  ...errors.unauthorized('Not signed in'),
  ...errors.forbidden(
    'This is not yours to change, or the call used a key: see data.reason',
    'key',
    'role',
  ),
  ...errors.tooMany('identity_write', 'identity_publish'),
});

/** Why an account can't be made (422 `data.reason`), besides `username_reserved`. */
export const accountRefusals = [
  'username_reserved',
  'person_account',
  'owned_accounts',
  'per_day',
  'email_not_confirmed',
] as const;

/** Why an element can't be added (422 `data.reason`). */
export const elementRefusals = [
  'unknown_element',
  'kind_not_allowed',
  'page_full',
  'element_too_big',
  'page_too_big',
  'not_with_visitors',
  'custom_later',
  'removed',
] as const;

export const identityCalls = {
  identity: {
    accounts: {
      /** Makes an account (a person, a business or an organisation) with its address, its page and its root link; the caller owns it. */
      create: identityCall
        .route({
          method: 'POST',
          path: '/identity/accounts',
          successStatus: 201,
          summary: 'Make an account with its address and page (signed in, never with a key)',
          tags: ['identity'],
        })
        .errors({
          ...errors.conflict('username_taken'),
          ...errors.refused(...accountRefusals),
        })
        .input(createAccountInput)
        .output(createdAccount),

      /** Changes an account's display name and whether it is listed, for its owners and admins. */
      update: identityCall
        .route({
          method: 'POST',
          path: '/identity/accounts/{id}',
          summary: "Change an account's display name or listing (signed in, never with a key)",
          tags: ['identity'],
        })
        .errors({ ...errors.notFound('account'), ...errors.conflict() })
        .input(updateAccountInput)
        .output(updatedAccount),
    },

    elements: {
      /** Puts a library element on a page's link, before another element or last. */
      add: identityCall
        .route({
          method: 'POST',
          path: '/identity/pages/{id}/elements',
          successStatus: 201,
          summary: 'Put an element on a page (signed in, never with a key)',
          tags: ['identity'],
        })
        .errors({
          ...errors.notFound('page, link or element'),
          ...errors.conflict(),
          ...errors.refused(...elementRefusals),
        })
        .input(addElementInput)
        .output(addedElement),

      /** Shows or hides an element at once, on every link, without a publish. */
      setShown: identityCall
        .route({
          method: 'POST',
          path: '/identity/elements/{id}/shown',
          summary: 'Show or hide an element at once (signed in, never with a key)',
          tags: ['identity'],
        })
        .errors({ ...errors.notFound('element'), ...errors.conflict() })
        .input(setShownInput)
        .output(shownElement),
    },

    pages: {
      /** Publishes the page: freezes the public part of the draft into a new live version. */
      publish: identityCall
        .route({
          method: 'POST',
          path: '/identity/pages/{id}/publish',
          summary: "Publish a page's draft (signed in, never with a key)",
          tags: ['identity'],
        })
        .errors({
          ...errors.notFound('page'),
          ...errors.conflict('stale_draft'),
          ...errors.refused('page_too_big'),
        })
        .input(publishInput)
        .output(publishedPage),
    },
  },
};

/** Identity's calls as the root contract takes them: `identity.accounts.*`, `identity.elements.*`, `identity.pages.*`. */
export const identityContract = identityCalls;
