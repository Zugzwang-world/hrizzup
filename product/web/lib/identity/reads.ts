import type { identity } from '@hrizzup/api';
import { isLinkShape, isUsernameShape } from '@hrizzup/core';
import { ORPCError } from '@orpc/server';
import type { EdgeTags } from '@/lib/api/caching.ts';
import { badRequest } from '@/lib/api/ground-rules.ts';
import { siteOrigin } from '@/lib/env.ts';
import type { DirectoryAnswer } from './answer.ts';
import { normaliseUsername } from './calls.ts';
import { identityError } from './errors.ts';
import { directoryAfter } from './forms/cursor.ts';
import { pageListOf, pageReadOf } from './forms/read.ts';
import { type PageAnswer, readDirectory, readPublicPage } from './page.ts';
import { acctTag, nameTag } from './tags.ts';

/**
 * Identity's two public reads (docs/design/identity-machine.md, section 7.2): `identity.pages.get`, a page's words and addresses
 * as data, and `identity.pages.list`, the listed pages. Both answer anyone, with no key, so there is no session and no limit of
 * the app's own: a found answer is kept at the edge for the page's hour (`Vercel-CDN-Cache-Control`, written from the contract by
 * `everyCall`) under the tags of what it shows, and a miss is one indexed read of the database as nobody. The MCP server runs the
 * same two in process as tools.
 *
 * `get`, in this order:
 *
 * 1. the username is trimmed and lower-cased, and refused (400, the issue on `username`) when it isn't a username's shape; the
 *    link the same way, by the slug shape (400 on `link`);
 * 2. one read of `identity.public_page` as nobody (`readPublicPage`, the page's own, 3 seconds at most);
 * 3. a name a renamed account still holds is followed once, by one more read of the new name (and the same link);
 * 4. no page is 404 "No such page", which the API never keeps. So is a page made in the studio, until this call has a shape for one;
 *    its Markdown text is there for every reader;
 * 5. a page is tagged (`context.tags`): the name asked, the current name when a held one was followed, and the account; then
 *    `pageReadOf` builds the answer field by field.
 *
 * `list`: the cursor is decoded (one this list didn't give is 400 on `cursor`), `readDirectory` is read as nobody, and
 * `pageListOf` builds the answer.
 *
 * A database that fails (busy, not set up, past its time) is 503 "try again", which the API never keeps.
 */

/** What the reads reach out to. */
export type ReadDeps = {
  page: (name: string, link: string | null) => Promise<PageAnswer>;
  directory: (after: string | null, size: number) => Promise<DirectoryAnswer>;
  origin: () => string;
};

/** The real dependencies. */
export const realReadDeps: ReadDeps = {
  page: readPublicPage,
  directory: readDirectory,
  origin: () => siteOrigin(),
};

/** What a read is given by the API: only what it tells the edge. */
export type ReadContext = { tags: Pick<EdgeTags, 'add'> };

/** What a list holds when `limit` isn't sent (the API's one page size). */
const DEFAULT_LIST = 50;

const NAME_MESSAGE =
  'A username is 3 to 30 lower-case letters, digits and underscores, with a letter, and no underscore at either end or twice in a row';
const LINK_MESSAGE = 'A link is lower-case letters, digits and hyphens, starting with a letter';
const CURSOR_MESSAGE = 'Not a cursor from this list: send back the `next` it gave';

/** `Pim ` is `pim`; ASCII capitals only, as the database and the page's own address do. */
const lowerAscii = (text: string): string => text.trim().replace(/[A-Z]/g, (c) => c.toLowerCase());

function checkedName(text: string): string {
  const name = normaliseUsername(text);
  if (!isUsernameShape(name)) {
    throw badRequest(NAME_MESSAGE, [{ path: 'username', message: NAME_MESSAGE }]);
  }
  return name;
}

function checkedLink(text: string): string {
  const link = lowerAscii(text);
  if (!isLinkShape(link)) {
    throw badRequest(LINK_MESSAGE, [{ path: 'link', message: LINK_MESSAGE }]);
  }
  return link;
}

const unavailable = () =>
  new ORPCError('SERVICE_UNAVAILABLE', {
    status: 503,
    message: 'The database is busy: try again',
  });

/** What a failed read is, in the API's words: a 503, with the cause's message (never its text) in the log. */
function failed(error: unknown): unknown {
  const known = identityError(error);
  if (known instanceof ORPCError) return known;
  console.error('identity read failed', {
    message: error instanceof Error ? error.message : 'unknown',
  });
  return unavailable();
}

/** The two reads, made from what they reach out to. */
export function makeReads(deps: ReadDeps = realReadDeps) {
  const attempt = async <T>(work: () => Promise<T>): Promise<T> => {
    try {
      return await work();
    } catch (error) {
      throw failed(error);
    }
  };

  return {
    /** `identity.pages.get`. */
    async readPage(
      context: ReadContext,
      input: identity.PageReadInput,
    ): Promise<identity.PageRead> {
      const asked = checkedName(input.username);
      const link = input.link === undefined ? null : checkedLink(input.link);
      let answer = await attempt(() => deps.page(asked, link));
      let followed = false;
      if ('redirect' in answer) {
        const { username, link: target } = answer.redirect;
        followed = true;
        answer = await attempt(() => deps.page(username, target));
      }
      if ('studio' in answer || !answer.found) {
        throw new ORPCError('NOT_FOUND', { status: 404, message: 'No such page' });
      }
      context.tags.add(nameTag(asked));
      if (followed) context.tags.add(nameTag(answer.account.username));
      context.tags.add(acctTag(answer.account.id));
      return pageReadOf(answer, deps.origin());
    },

    /** `identity.pages.list`. */
    async listPages(
      _context: ReadContext,
      input: { cursor?: string | undefined; limit?: number | undefined } | undefined,
    ): Promise<identity.PageList> {
      let after: string | null = null;
      if (input?.cursor !== undefined) {
        after = directoryAfter(input.cursor);
        if (after === null) {
          throw badRequest(CURSOR_MESSAGE, [{ path: 'cursor', message: CURSOR_MESSAGE }]);
        }
      }
      const answer = await attempt(() => deps.directory(after, input?.limit ?? DEFAULT_LIST));
      return pageListOf(answer, deps.origin());
    },
  };
}
