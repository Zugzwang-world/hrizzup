import type { identity } from '@hrizzup/api';
import { isUsernameShape } from '@hrizzup/core';
import { type Transaction, transaction } from '@hrizzup/db';
import { checkSettings, findRecord } from '@hrizzup/elements';
import { ORPCError } from '@orpc/server';
import { type ApiContext, type SignedIn, signedIn } from '@/lib/api/context.ts';
import { carriesKey } from '@/lib/api/credential.ts';
import { badRequest } from '@/lib/api/ground-rules.ts';
import { databasePool } from '@/lib/api/person.ts';
import { identityError } from './errors.ts';
import { allowIdentity, enforce, type LimitName } from './limits.ts';
import { type Purge, purgePublicPages } from './purge.ts';

/**
 * Identity's five write calls (docs/design/pages.md, section 6): the order every call follows, and what each asks of the
 * database.
 *
 * 1. **The session:** nobody signed in is 401; a request that carries an API key is 403 `key`, whichever key it is.
 * 2. **The `identity-write` limit** (120 a minute, counted by the signed-in user), then, for publish only, **the
 *    `identity-publish` limit** (10 a minute, the same user). Neither counts an ID from the request.
 * 3. **The website's own checks,** before the database sees anything: a username's shape (create); an element the code has, its
 *    settings against its own record, and a kind its record allows (add). They are the validator the seed and the renderer use.
 * 4. **One transaction as the signed-in user** (`@hrizzup/db`'s `transaction`, which retries what the database asks to retry):
 *    one database function, which takes a request ID, so a retry gets the stored answer and nothing is done twice. Every
 *    refusal is answered in the API's format (`errors.ts`).
 * 5. **The purge, after the commit** (`purge.ts`): the public pages the write changed are cleared, and the call answers whether
 *    visitors see it now (`publicPage`).
 * 6. **The answer,** built field by field from the database's (never converting the case of whatever came), without `purge`.
 *
 * Each call is a function of the context and the input, made from the things it reaches out to (`CallDeps`), so the tests can
 * see the order and the keys without a database or Redis.
 */

/** What a call is given from the request: its headers, and the response's, where a limit sets its own. */
export type CallContext = Pick<ApiContext, 'headers'> & { resHeaders?: Headers };

/** What the calls reach out to. */
export type CallDeps = {
  /** Who is signed in, or the call's 401 or 403 `key`. */
  session: (headers: Headers) => Promise<Pick<SignedIn, 'id'>>;
  /** Counts one call against a limit by the signed-in user, or throws the 429. */
  allow: (name: LimitName, userId: string, resHeaders?: Headers) => Promise<void>;
  /** One transaction as the signed-in user, every refusal answered in the API's format. */
  run: <T>(userId: string, work: (tx: Transaction) => Promise<T>) => Promise<T>;
  /** Clears the public pages a write changed, after its commit. */
  purge: (purge: Purge) => Promise<identity.PublicPage>;
};

const KEY_REFUSED = 'This call is made signed in on the website or in the app, never with a key';

/** The signed-in account making an identity call: never a key (403 `key`), and nobody signed in is 401. */
export async function sessionOf(headers: Headers): Promise<Pick<SignedIn, 'id'>> {
  if (carriesKey(headers)) {
    throw new ORPCError('FORBIDDEN', {
      status: 403,
      message: KEY_REFUSED,
      data: { reason: 'key' },
    });
  }
  const user = await signedIn(headers);
  if (!user) throw new ORPCError('UNAUTHORIZED', { status: 401, message: 'Not signed in' });
  return user;
}

/** The real dependencies. */
export const realDeps: CallDeps = {
  session: sessionOf,
  allow: async (name, userId, resHeaders) => {
    enforce(name, await allowIdentity(name, userId), resHeaders);
  },
  run: async (userId, work) => {
    try {
      return await transaction(databasePool(), work, { account: userId });
    } catch (error) {
      throw identityError(error);
    }
  },
  purge: (purge) => purgePublicPages(purge),
};

// ---------------------------------------------------------------------------------------------
// What the database answers
// ---------------------------------------------------------------------------------------------

/** An account as `identity._account_view` shows it; its `tribute` and `made_by` never leave the website. */
type AccountRow = {
  id: string;
  kind: identity.AccountKind;
  username: string;
  display_name: string;
  listed: boolean;
  claimed: boolean;
  created_at: string;
};

/** An account as the contract answers it, field by field. */
export function accountOf(row: AccountRow): identity.Account {
  return {
    id: row.id,
    kind: row.kind,
    username: row.username,
    displayName: row.display_name,
    listed: row.listed,
    claimed: row.claimed,
    createdAt: row.created_at,
  };
}

/** One call of one database function, and what it answered. */
async function answerOf<T>(tx: Transaction, sql: string, values: unknown[]): Promise<T> {
  const result = await tx.query<{ answer: T }>(`select ${sql} as answer`, values);
  const row = result.rows[0];
  if (!row) throw new Error('The database answered nothing');
  return row.answer;
}

// ---------------------------------------------------------------------------------------------
// The website's own checks
// ---------------------------------------------------------------------------------------------

/** A username as the database keeps it: trimmed and lower-cased (ASCII letters only: a name with anything else is refused). */
export function normaliseUsername(text: string): string {
  return text.trim().replace(/[A-Z]/g, (letter) => letter.toLowerCase());
}

const refused = (reason: string, message: string) =>
  new ORPCError('REFUSED', { status: 422, message, data: { reason } });

/** A username that isn't a username's shape is a 400 on `username`, before the database sees it. */
function checkedUsername(text: string): string {
  const name = normaliseUsername(text);
  if (!isUsernameShape(name)) {
    const message =
      'A username is 3 to 30 lower-case letters, digits and underscores, with a letter, and no underscore at either end or twice in a row';
    throw badRequest(message, [{ path: 'username', message }]);
  }
  return name;
}

/**
 * The element an add names, checked as the renderer and the seed check it: the code has this version (422 `unknown_element`),
 * its settings pass its own record (400, each problem in `data.issues` under `settings`), and its record allows the kind (422
 * `kind_not_allowed`).
 */
function checkedElement(input: identity.AddElementInput): void {
  const record = findRecord(input.element, input.version);
  if (!record) {
    throw refused(
      'unknown_element',
      'No such element or version in the library: check its key and version',
    );
  }
  const checked = checkSettings(input.element, input.version, input.settings);
  if (!checked.ok) {
    const issues = checked.problems.map((problem) => ({
      path: problem.path === '' ? 'settings' : `settings.${problem.path}`,
      message: problem.rule === undefined ? problem.code : `${problem.code}: ${problem.rule}`,
    }));
    throw badRequest("The settings don't fit this element: see data.issues", issues);
  }
  if (!(record.kinds as readonly string[]).includes(input.kind)) {
    throw refused(
      'kind_not_allowed',
      `This element can't be added as ${input.kind}: it allows ${record.kinds.join(' or ')}`,
    );
  }
}

// ---------------------------------------------------------------------------------------------
// The calls
// ---------------------------------------------------------------------------------------------

type CreateRow = {
  account: AccountRow;
  role: 'owner';
  page: { id: string };
  root_link: { id: string };
  purge: Purge;
};
type UpdateRow = { account: AccountRow; purge: Purge };
type AddRow = {
  element: { id: string; revision: number };
  placement: { link_id: string; position: number };
  page: { draft_revision: number };
  purge: Purge;
};
type ShownRow = { element: { id: string; shown: boolean }; purge: Purge };
type PublishRow = {
  version: { number: number; published_at: string };
  unchanged: boolean;
  purge: Purge;
};

/** The five calls, made from what they reach out to. */
export function makeCalls(deps: CallDeps = realDeps) {
  /** The session, then the write limit: what every call starts with. */
  async function start(context: CallContext, publish = false): Promise<string> {
    const user = await deps.session(context.headers);
    await deps.allow('identity-write', user.id, context.resHeaders);
    if (publish) await deps.allow('identity-publish', user.id, context.resHeaders);
    return user.id;
  }

  return {
    /** `identity.accounts.create`. */
    async createAccount(
      context: CallContext,
      input: identity.CreateAccountInput,
    ): Promise<identity.CreatedAccount> {
      const userId = await start(context);
      const username = checkedUsername(input.username);
      const row = await deps.run(userId, (tx) =>
        answerOf<CreateRow>(tx, 'identity.create_account($1, $2, $3, $4)', [
          input.requestId,
          input.kind,
          username,
          input.displayName,
        ]),
      );
      const publicPage = await deps.purge(row.purge);
      return {
        account: accountOf(row.account),
        role: row.role,
        page: { id: row.page.id },
        rootLink: { id: row.root_link.id },
        publicPage,
      };
    },

    /** `identity.accounts.update`. */
    async updateAccount(
      context: CallContext,
      input: identity.UpdateAccountInput,
    ): Promise<identity.UpdatedAccount> {
      const userId = await start(context);
      const changes = {
        ...(input.displayName === undefined ? {} : { display_name: input.displayName }),
        ...(input.listed === undefined ? {} : { listed: input.listed }),
      };
      const row = await deps.run(userId, (tx) =>
        answerOf<UpdateRow>(tx, 'identity.update_account($1, $2, $3::jsonb)', [
          input.requestId,
          input.id,
          JSON.stringify(changes),
        ]),
      );
      const publicPage = await deps.purge(row.purge);
      return { account: accountOf(row.account), publicPage };
    },

    /** `identity.elements.add`. */
    async addElement(
      context: CallContext,
      input: identity.AddElementInput,
    ): Promise<identity.AddedElement> {
      const userId = await start(context);
      checkedElement(input);
      const row = await deps.run(userId, (tx) =>
        answerOf<AddRow>(tx, 'identity.add_element($1, $2, $3, $4, $5, $6::jsonb, $7, $8)', [
          input.requestId,
          input.id,
          input.element,
          input.version,
          input.kind,
          // Exactly the value that was checked (design, elements section 8.1).
          JSON.stringify(input.settings),
          input.linkId ?? null,
          input.beforeElementId ?? null,
        ]),
      );
      const publicPage = await deps.purge(row.purge);
      return {
        element: { id: row.element.id, revision: row.element.revision },
        placement: { linkId: row.placement.link_id, position: row.placement.position },
        page: { draftRevision: row.page.draft_revision },
        publicPage,
      };
    },

    /** `identity.elements.setShown`. */
    async setShown(
      context: CallContext,
      input: identity.SetShownInput,
    ): Promise<identity.ShownElement> {
      const userId = await start(context);
      const row = await deps.run(userId, (tx) =>
        answerOf<ShownRow>(tx, 'identity.set_shown($1, $2, $3)', [
          input.requestId,
          input.id,
          input.shown,
        ]),
      );
      const publicPage = await deps.purge(row.purge);
      return { element: { id: row.element.id, shown: row.element.shown }, publicPage };
    },

    /** `identity.pages.publish`. */
    async publish(
      context: CallContext,
      input: identity.PublishInput,
    ): Promise<identity.PublishedPage> {
      const userId = await start(context, true);
      const row = await deps.run(userId, (tx) =>
        answerOf<PublishRow>(tx, 'identity.publish($1, $2, $3)', [
          input.requestId,
          input.id,
          input.draftRevision,
        ]),
      );
      const publicPage = await deps.purge(row.purge);
      return {
        version: { number: row.version.number, publishedAt: row.version.published_at },
        unchanged: row.unchanged,
        publicPage,
      };
    },
  };
}
