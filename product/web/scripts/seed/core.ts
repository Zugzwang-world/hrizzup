import { uuidv7 } from '@hrizzup/core';
import { errorCode, type Transaction, transaction } from '@hrizzup/db';
import { pageSetProblems } from '../pages/check.ts';
import { pageFiles } from '../pages/index.ts';
import type { PageFile } from '../pages/types.ts';
import { buildPlan, cleanPlan, type DraftView, drawnKeys, type LinkName } from './plan.ts';

/**
 * The seed's work (docs/design/pages.md, section 5.3): rebuilds each sample page on a database, whole or not at all, and reads
 * every link back as a visitor would. It imports only `@hrizzup/db`, `@hrizzup/core`, `@hrizzup/elements` (through
 * `../pages/check.ts`) and the page files, so the Database check's test (`infra/supabase/tests/identity/seed_pages.test.ts`) runs
 * it by path on a fresh database, and `seed-pages.ts` runs it on staging after its own guards (`guard.ts`).
 *
 * One transaction per page, as the seed's own sign-in (`statementTimeoutMs: 10000`, so each of the ~500 statements of the
 * largest page has its own 10 seconds): the account (made, or found by its username in `identity.my_accounts()`), its display
 * name and listing, the draft emptied (every element removed, every link but the root removed), the links and elements
 * built in file order (`plan.ts`), the publish, and the read-back. A refusal anywhere rolls the page back.
 */

/** The seed was refused, or a page could not be seeded: the message is safe to print and holds no value. */
export class SeedFailed extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SeedFailed';
  }
}

type Pool = Parameters<typeof transaction>[0];

/** One page's outcome. */
export type Seeded = { username: string; version: number; elements: number; links: number };

type AccountRow = {
  account: { id: string; username: string; display_name: string; listed: boolean };
  page: { id: string };
};
type DraftAnswer = DraftView & { page: { draft_revision: number } };
type PublicLink = { found: boolean; elements?: Array<{ element: string }> };

/** One call of one of `identity`'s functions, and what it answered. */
async function call<T>(
  tx: Transaction,
  name: string,
  args: unknown[],
  cast: string[] = [],
): Promise<T> {
  const marks = args.map((_, index) => `$${index + 1}${cast[index] ?? ''}`).join(', ');
  const result = await tx.query<{ answer: T }>(`select identity.${name}(${marks}) as answer`, args);
  const row = result.rows[0];
  if (!row) throw new SeedFailed(`${name} answered nothing`);
  return row.answer;
}

/** A refusal in words that hold no value: the database's own code and fixed message, or just the kind of error. */
function refusalText(error: unknown): string {
  const code = errorCode(error);
  if (code !== undefined && /^[0-9A-Z]{5}$/.test(code)) {
    const message = (error as { message?: unknown }).message;
    return typeof message === 'string' ? `${code}: ${message}` : code;
  }
  return error instanceof Error ? error.name : 'an error';
}

/**
 * A database refusal as the seed says it, or null when it isn't one the seed knows. `HZI01` means another account has the name
 * or a deleted account's name is still held (30 days), which only staging's `identity.usernames` can clear (design, section 5.2).
 */
function refusalOf(file: PageFile, error: unknown): string | null {
  const code = errorCode(error);
  const detail = (error as { detail?: unknown }).detail;
  if (code === 'HZI01') {
    return `${file.username} is taken or held on staging: choose another name in its page file`;
  }
  if (code === 'HZI03' && detail === 'per_day') {
    return `${file.username}: the seed's sign-in has made its 3 accounts for today: run again tomorrow`;
  }
  return null;
}

/** Makes the account, or finds this sign-in's own by its username, and brings its display name and listing to the file's. */
async function accountFor(
  tx: Transaction,
  file: PageFile,
): Promise<{ account: string; page: string }> {
  const mine = await call<{ accounts: AccountRow[] }>(tx, 'my_accounts', []);
  const found = mine.accounts.find((entry) => entry.account.username === file.username);
  if (found) {
    const changes: Record<string, unknown> = {};
    if (found.account.display_name !== file.displayName) changes.display_name = file.displayName;
    if (found.account.listed !== file.listed) changes.listed = file.listed;
    if (Object.keys(changes).length > 0) {
      await call(
        tx,
        'update_account',
        [uuidv7(), found.account.id, JSON.stringify(changes)],
        ['', '', '::jsonb'],
      );
    }
    return { account: found.account.id, page: found.page.id };
  }
  const made = await call<{ account: { id: string }; page: { id: string } }>(tx, 'create_account', [
    uuidv7(),
    file.kind,
    file.username,
    file.displayName,
  ]);
  if (!file.listed) {
    await call(
      tx,
      'update_account',
      [uuidv7(), made.account.id, JSON.stringify({ listed: false })],
      ['', '', '::jsonb'],
    );
  }
  return { account: made.account.id, page: made.page.id };
}

/** Rebuilds one page inside `tx`, as the seed's sign-in. */
async function rebuild(tx: Transaction, file: PageFile): Promise<Seeded> {
  const { page: pageId } = await accountFor(tx, file);

  // The draft, emptied: the root link is never touched.
  const before = await call<DraftAnswer>(tx, 'draft', [pageId]);
  for (const step of cleanPlan(before)) {
    await call(tx, step.call, [uuidv7(), step.id]);
  }

  // The links and the elements, in file order.
  const linkIds = new Map<LinkName, string>();
  const root = before.links.find((link) => link.slug === null);
  if (!root) throw new SeedFailed(`${file.username}: the page has no root link`);
  linkIds.set(null, root.id);
  const elementIds = new Map<string, string>();
  for (const step of buildPlan(file)) {
    if (step.call === 'add_link') {
      const added = await call<{ link: { id: string } }>(tx, 'add_link', [
        uuidv7(),
        pageId,
        step.slug,
        step.title,
        step.listed,
      ]);
      linkIds.set(step.slug, added.link.id);
    } else if (step.call === 'add_element') {
      const element = file.elements[step.name];
      const linkId = linkIds.get(step.link);
      if (!element || !linkId) {
        throw new SeedFailed(`${file.username}: ${step.name} has no place to go`);
      }
      const added = await call<{ element: { id: string } }>(
        tx,
        'add_element',
        [
          uuidv7(),
          pageId,
          element.element,
          element.version,
          element.kind,
          JSON.stringify(element.settings),
          linkId,
          null,
        ],
        ['', '', '', '', '', '::jsonb'],
      );
      elementIds.set(step.name, added.element.id);
    } else if (step.call === 'place_element') {
      const linkId = linkIds.get(step.link);
      const elementId = elementIds.get(step.name);
      if (!linkId || !elementId) {
        throw new SeedFailed(`${file.username}: ${step.name} has no place to go`);
      }
      await call(tx, 'place_element', [uuidv7(), linkId, elementId, null]);
    } else {
      const elementId = elementIds.get(step.name);
      if (!elementId) throw new SeedFailed(`${file.username}: ${step.name} was never made`);
      await call(tx, 'set_shown', [uuidv7(), elementId, step.shown]);
    }
  }

  // The publish, at the draft's revision as it now stands.
  const after = await call<DraftAnswer>(tx, 'draft', [pageId]);
  const published = await call<{ version: { number: number } }>(tx, 'publish', [
    uuidv7(),
    pageId,
    after.page.draft_revision,
  ]);

  // The read-back, as a visitor: every link found, with the drawn elements in the file's order.
  for (const link of file.links) {
    const seen = await call<PublicLink>(tx, 'public_page', [file.username, link.slug]);
    const want = drawnKeys(file, link.slug);
    const got = (seen.elements ?? []).map((element) => element.element);
    const where = link.slug === null ? 'the root link' : `the link ${link.slug}`;
    if (seen.found !== true) {
      throw new SeedFailed(`${file.username}: ${where} is not found after publishing`);
    }
    if (got.length !== want.length || got.some((key, index) => key !== want[index])) {
      throw new SeedFailed(`${file.username}: ${where} shows other elements than its file lists`);
    }
  }

  return {
    username: file.username,
    version: published.version.number,
    elements: Object.keys(file.elements).length,
    links: file.links.length,
  };
}

/**
 * Seeds each file in order, as `seedUser` (a confirmed sign-in the caller made), and logs one line for each page that is
 * published. Every file is checked first and nothing is written if any has a problem. A page that fails is rolled back, and the
 * others are still tried; the failures are named, one line each, in the one `SeedFailed` thrown at the end.
 */
export async function seedPages(
  pool: Pool,
  seedUser: string,
  log: (line: string) => void,
  files: readonly PageFile[] = pageFiles,
): Promise<Seeded[]> {
  const problems = pageSetProblems(files);
  if (problems.length > 0) {
    throw new SeedFailed(`A page file breaks a rule (nothing was written): ${problems.join('; ')}`);
  }
  const done: Seeded[] = [];
  const failures: string[] = [];
  for (const file of files) {
    try {
      const seeded = await transaction(pool, (tx) => rebuild(tx, file), {
        account: seedUser,
        statementTimeoutMs: 10_000,
      });
      log(
        `${seeded.username}: published version ${seeded.version} (${seeded.elements} elements, ${seeded.links} links)`,
      );
      done.push(seeded);
    } catch (error) {
      const message =
        refusalOf(file, error) ??
        (error instanceof SeedFailed
          ? error.message
          : `${file.username}: the database refused: ${refusalText(error)}`);
      failures.push(message);
    }
  }
  if (failures.length > 0) throw new SeedFailed(failures.join('\n'));
  return done;
}
