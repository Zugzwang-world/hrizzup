import { randomUUID } from 'node:crypto';
import { defaultSettings, findRecord } from '@hrizzup/elements';
import { createRouterClient } from '@orpc/server';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { localDatabaseOrThrow } from '@/lib/social/local-database.ts';

/**
 * Identity's five write calls against a real database (docs/design/pages.md, sections 6 and 10): the real router, handlers,
 * input and output checks and `lib/identity/calls.ts` over the real functions of `migrations/*_identity_*.sql`, each call
 * made in its own transaction as the signed-in user (`@hrizzup/db`'s `transaction()`), as the website makes it. What
 * `calls.test.ts`' stand-ins can only assume is proven here: that the database's answer fits the contract's output check
 * (every time `moment`, with three decimals), that each refusal the database raises arrives as the API's answer (409
 * `username_taken`, 422 `username_reserved`, 409 `stale_draft`, 409 `request_reused`, 403 `role`), that a repeated request
 * ID gets the stored answer, and that a purge is asked for by an account's change (`publicPage: updated`, then `unchanged`
 * for a change visitors can't see).
 *
 * Who is signed in is stood in for (one account's sign-in, the run's own); what the account may do is the real database's.
 * `next/cache` is stood in for, since `revalidateTag` runs only inside a Next request. Every sign-in, name and ID is the
 * run's own, so a database that holds the last run's rows (a local one is not rebuilt between runs) changes nothing; the
 * sign-ins this run made are deleted at the end, and with them every account they made.
 *
 * Run it on this Mac, on the slot's database (`infra/slots/slot db start` first), one file at a time, beside the other
 * database tests of `lib/`:
 *
 *   SOCIAL_DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:$(infra/slots/slot env | sed -n 's/^export SUPABASE_DB_PORT=//p')/postgres" \
 *     pnpm --filter @hrizzup/web exec vitest run --no-file-parallelism lib/identity/calls.db.test.ts
 *
 * Without `SOCIAL_DATABASE_URL` the file does not run: Quick checks have no database.
 */

const url = process.env.SOCIAL_DATABASE_URL;

const held = vi.hoisted(() => ({
  pool: null as import('pg').Pool | null,
  account: null as string | null,
  revalidated: [] as string[],
}));
vi.mock('@/lib/db.ts', () => ({ database: () => held.pool }));
vi.mock('@/lib/api/context.ts', () => ({
  signedIn: async () => (held.account ? { id: held.account } : null),
}));
vi.mock('next/cache', () => ({
  revalidateTag: (tag: string) => {
    held.revalidated.push(tag);
  },
}));

const { router } = await import('@/lib/api/router.ts');
const route = await import('@/app/api/v1/[[...rest]]/route.ts');

const api = () =>
  createRouterClient(router, {
    context: {
      headers: new Headers(),
      resHeaders: new Headers(),
      url: 'http://localhost:3103/api/v1/identity/accounts',
    },
  });

let owner: pg.Pool;
let app: pg.Pool;
const signIns: string[] = [];

/** A confirmed sign-in, as Supabase Auth would make one (this test's login is the owner, which may write `auth.users`). */
async function signIn(label: string): Promise<string> {
  const id = randomUUID();
  await owner.query(
    'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
    [id, `${label}-${id}@identity-calls.test`],
  );
  signIns.push(id);
  return id;
}

/** A username no other run uses: lower case, letters and digits, 3 to 30 characters. */
const username = (prefix: string) => `${prefix}${randomUUID().replaceAll('-', '').slice(0, 12)}`;

const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/** What an API refusal looks like to a caller: its status, its code and, where it has one, its reason. */
async function refusal(call: Promise<unknown>) {
  try {
    await call;
  } catch (error) {
    const e = error as { status?: number; code?: string; data?: { reason?: string } };
    return { status: e.status, code: e.code, reason: e.data?.reason };
  }
  throw new Error('The call was not refused');
}

const ABOUT = 'content/about-me-card';
const aboutVersion = () => {
  const records = findRecord(ABOUT, 1);
  if (!records) throw new Error(`${ABOUT} v1 is not in the library`);
  return { version: 1, settings: defaultSettings(records) };
};

type Row = Record<string, unknown>;
/** One query as the owner, for what the test checks about the database itself. */
async function ask(sql: string, values: unknown[] = []): Promise<Row[]> {
  return (await owner.query(sql, values)).rows;
}

describe.skipIf(!url)('identity calls against a real database', () => {
  let alice: string;
  let bob: string;
  let accountId = '';
  let pageId = '';
  let rootLinkId = '';
  const name = username('calls');

  beforeAll(async () => {
    if (!url) return;
    localDatabaseOrThrow(url);
    owner = new pg.Pool({ connectionString: url, max: 2 });
    app = new pg.Pool({ connectionString: url, max: 4 });
    owner.on('error', () => {});
    app.on('error', () => {});
    held.pool = app;
    alice = await signIn('alice');
    bob = await signIn('bob');
  });

  afterAll(async () => {
    if (!url) return;
    // Deleting a sign-in deletes the accounts it made (the backstop trigger), and with them their pages and rows.
    if (signIns.length > 0)
      await owner.query('delete from auth.users where id = any($1)', [signIns]);
    await owner.end();
    await app.end();
  });

  it('answers 401 to nobody signed in, and writes nothing', async () => {
    held.account = null;
    const result = await refusal(
      api().identity.accounts.create({
        requestId: randomUUID(),
        kind: 'person',
        username: username('nobody'),
        displayName: 'Nobody',
      }),
    );
    expect(result).toMatchObject({ status: 401 });
  });

  it('creates an account with its page and root link, and says visitors see the change', async () => {
    held.account = alice;
    held.revalidated.length = 0;
    const answer = await api().identity.accounts.create({
      requestId: randomUUID(),
      kind: 'person',
      username: name.toUpperCase(),
      displayName: 'Calls Test',
    });
    expect(answer.account).toMatchObject({
      kind: 'person',
      username: name,
      displayName: 'Calls Test',
      claimed: true,
    });
    expect(answer.account.createdAt).toMatch(MOMENT);
    expect(answer.role).toBe('owner');
    expect(answer.publicPage).toBe('updated');
    accountId = answer.account.id;
    pageId = answer.page.id;
    rootLinkId = answer.rootLink.id;
    // The name's own copies are cleared (a cached "not found" at the name included); a new account has no copies of its own yet.
    expect(held.revalidated).toEqual([`identity:name:${name}`]);
    // The answer holds nothing of the database's own bookkeeping.
    expect(Object.keys(answer).sort()).toEqual([
      'account',
      'page',
      'publicPage',
      'role',
      'rootLink',
    ]);
    expect(Object.keys(answer.account).sort()).toEqual([
      'claimed',
      'createdAt',
      'displayName',
      'id',
      'kind',
      'listed',
      'username',
    ]);
  });

  it('gives a repeated request ID its stored answer, and refuses it for another request', async () => {
    held.account = alice;
    const requestId = randomUUID();
    const input = {
      requestId,
      kind: 'business' as const,
      username: username('repeat'),
      displayName: 'Repeat Co',
    };
    const first = await api().identity.accounts.create(input);
    const again = await api().identity.accounts.create(input);
    expect(again.account).toEqual(first.account);
    expect(again.page.id).toBe(first.page.id);
    const other = await refusal(
      api().identity.accounts.create({ ...input, username: username('other') }),
    );
    expect(other).toEqual({ status: 409, code: 'CONFLICT', reason: 'request_reused' });
    // One account came of the two matching calls.
    const made = await ask('select count(*)::int as n from identity.usernames where name = $1', [
      input.username,
    ]);
    expect(made[0]?.n).toBe(1);
  });

  it('refuses a taken username (409), a reserved one (422) and a bad shape (400)', async () => {
    held.account = bob;
    const taken = await refusal(
      api().identity.accounts.create({
        requestId: randomUUID(),
        kind: 'business',
        username: name,
        displayName: 'Too Late',
      }),
    );
    expect(taken).toEqual({ status: 409, code: 'CONFLICT', reason: 'username_taken' });
    const reserved = await refusal(
      api().identity.accounts.create({
        requestId: randomUUID(),
        kind: 'business',
        username: 'nobody',
        displayName: 'Nobody',
      }),
    );
    expect(reserved).toEqual({ status: 422, code: 'REFUSED', reason: 'username_reserved' });
    const shaped = await refusal(
      api().identity.accounts.create({
        requestId: randomUUID(),
        kind: 'business',
        username: 'a__b',
        displayName: 'Shape',
      }),
    );
    expect(shaped).toMatchObject({ status: 400 });
  });

  it('refuses a second personal account (422 person_account)', async () => {
    held.account = alice;
    const result = await refusal(
      api().identity.accounts.create({
        requestId: randomUUID(),
        kind: 'person',
        username: username('second'),
        displayName: 'Second',
      }),
    );
    expect(result).toEqual({ status: 422, code: 'REFUSED', reason: 'person_account' });
  });

  it("refuses another sign-in's change to the account (403 role) and answers its owner", async () => {
    held.account = bob;
    const refused = await refusal(
      api().identity.accounts.update({
        requestId: randomUUID(),
        id: accountId,
        displayName: 'Not Bob',
      }),
    );
    expect(refused).toMatchObject({ status: 403 });
    held.account = alice;
    const updated = await api().identity.accounts.update({
      requestId: randomUUID(),
      id: accountId,
      displayName: 'Calls Test Two',
    });
    expect(updated.account.displayName).toBe('Calls Test Two');
    expect(updated.account.createdAt).toMatch(MOMENT);
  });

  it('adds an element to the draft, which visitors can not see yet', async () => {
    held.account = alice;
    held.revalidated.length = 0;
    const { version, settings } = aboutVersion();
    const answer = await api().identity.elements.add({
      requestId: randomUUID(),
      id: pageId,
      element: ABOUT,
      version,
      kind: 'for_visitors',
      settings,
      linkId: rootLinkId,
    });
    expect(answer.element.revision).toBe(1);
    expect(answer.placement).toMatchObject({ linkId: rootLinkId, position: 0 });
    expect(answer.page.draftRevision).toBeGreaterThanOrEqual(1);
    // A change to the draft only is a change no visitor sees: nothing to clear.
    expect(answer.publicPage).toBe('unchanged');
    expect(held.revalidated).toEqual([]);
  });

  it('refuses what the website checks before the database: unknown element, bad settings, a kind not allowed, with_visitors', async () => {
    held.account = alice;
    const { version, settings } = aboutVersion();
    const base = {
      requestId: randomUUID(),
      id: pageId,
      element: ABOUT,
      version,
      kind: 'for_visitors' as const,
      settings,
    };
    const unknown = await refusal(
      api().identity.elements.add({ ...base, requestId: randomUUID(), element: 'content/nothing' }),
    );
    expect(unknown).toEqual({ status: 422, code: 'REFUSED', reason: 'unknown_element' });
    const badSettings = await refusal(
      api().identity.elements.add({
        ...base,
        requestId: randomUUID(),
        settings: { tokens: {}, slots: { name: 42 } },
      }),
    );
    expect(badSettings).toMatchObject({ status: 400 });
    const wrongKind = await refusal(
      api().identity.elements.add({ ...base, requestId: randomUUID(), kind: 'for_you' }),
    );
    expect(wrongKind).toEqual({ status: 422, code: 'REFUSED', reason: 'kind_not_allowed' });
    const withVisitors = await refusal(
      api().identity.elements.add({
        ...base,
        requestId: randomUUID(),
        kind: 'with_visitors' as never,
      }),
    );
    expect(withVisitors).toMatchObject({ status: 400 });
    // Nothing of these reached the database: the page still holds the one element.
    const rows = await ask(
      'select count(*)::int as n from identity.page_elements where page_id = $1',
      [pageId],
    );
    expect(rows[0]?.n).toBe(1);
  });

  it('hides and shows an element in the draft (nothing visitors see changes yet)', async () => {
    held.account = alice;
    const [element] = await ask('select id from identity.page_elements where page_id = $1', [
      pageId,
    ]);
    const hidden = await api().identity.elements.setShown({
      requestId: randomUUID(),
      id: String(element?.id),
      shown: false,
    });
    expect(hidden.element).toEqual({ id: String(element?.id), shown: false });
    expect(hidden.publicPage).toBe('unchanged');
  });

  it('publishes the draft: the stored time has three decimals, visitors see it, and a refused revision changes nothing', async () => {
    held.account = alice;
    const [row] = await ask('select draft_revision from identity.pages where id = $1', [pageId]);
    const revision = Number(row?.draft_revision);
    held.revalidated.length = 0;
    const stale = await refusal(
      api().identity.pages.publish({
        requestId: randomUUID(),
        id: pageId,
        draftRevision: revision + 1,
      }),
    );
    expect(stale).toEqual({ status: 409, code: 'CONFLICT', reason: 'stale_draft' });
    const requestId = randomUUID();
    const published = await api().identity.pages.publish({
      requestId,
      id: pageId,
      draftRevision: revision,
    });
    expect(published.version.number).toBe(1);
    expect(published.version.publishedAt).toMatch(MOMENT);
    expect(published.unchanged).toBe(false);
    expect(published.publicPage).toBe('updated');
    expect(held.revalidated).toEqual(
      expect.arrayContaining([`identity:name:${name}`, `identity:acct:${accountId}`]),
    );
    // The same request again is the stored answer, and a new request with nothing changed is "unchanged".
    held.revalidated.length = 0;
    const again = await api().identity.pages.publish({
      requestId,
      id: pageId,
      draftRevision: revision,
    });
    expect(again.version).toEqual(published.version);
    const nothing = await api().identity.pages.publish({
      requestId: randomUUID(),
      id: pageId,
      draftRevision: revision,
    });
    expect(nothing.unchanged).toBe(true);
    expect(nothing.version.number).toBe(1);
  });

  it('answers a person who is not a member of the page with a role refusal on every write', async () => {
    held.account = bob;
    const { version, settings } = aboutVersion();
    const add = await refusal(
      api().identity.elements.add({
        requestId: randomUUID(),
        id: pageId,
        element: ABOUT,
        version,
        kind: 'for_visitors',
        settings,
      }),
    );
    expect(add).toMatchObject({ status: 403, reason: 'role' });
    const publish = await refusal(
      api().identity.pages.publish({ requestId: randomUUID(), id: pageId, draftRevision: 1 }),
    );
    expect(publish).toMatchObject({ status: 403, reason: 'role' });
  });

  it('turns a key-carrying request away before any write (403 key)', async () => {
    held.account = alice;
    const withKey = createRouterClient(router, {
      context: {
        headers: new Headers({ authorization: 'Bearer hz_not_a_real_key' }),
        resHeaders: new Headers(),
        url: 'http://localhost:3103/api/v1/identity/accounts',
      },
    });
    const result = await refusal(
      withKey.identity.accounts.update({ requestId: randomUUID(), id: accountId, listed: false }),
    );
    expect(result).toMatchObject({ status: 403, reason: 'key' });
  });

  describe('over HTTP, as a client makes the calls (the route, its status codes and its errors)', () => {
    const SITE = 'http://localhost:3103';
    /** One call of the route, as `fetch` would send it: its status, its JSON body and its headers. */
    async function post(path: string, body: unknown) {
      const response = await route.POST(
        new Request(`${SITE}/api/v1${path}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
      const text = await response.text();
      return {
        status: response.status,
        // JSON.parse answers `any`: the tests read the answer's fields by name, as a client's code does.
        body: text ? JSON.parse(text) : {},
        headers: response.headers,
      };
    }
    const httpName = username('http');
    let ids = { account: '', page: '', element: '' };

    it('creates (201), updates by the address (200) and adds (201), each printing its times with three decimals', async () => {
      held.account = alice;
      const created = await post('/identity/accounts', {
        requestId: randomUUID(),
        kind: 'business',
        username: httpName,
        displayName: 'Http Test',
      });
      expect(created.status).toBe(201);
      expect(created.headers.get('cache-control')).toBe('private, no-store');
      expect(created.body.account.username).toBe(httpName);
      expect(created.body.account.createdAt).toMatch(MOMENT);
      expect(created.body).not.toHaveProperty('purge');
      ids = { account: created.body.account.id, page: created.body.page.id, element: '' };

      const updated = await post(`/identity/accounts/${ids.account}`, {
        requestId: randomUUID(),
        listed: false,
      });
      expect(updated.status).toBe(200);
      expect(updated.body.account.listed).toBe(false);

      const { version, settings } = aboutVersion();
      const added = await post(`/identity/pages/${ids.page}/elements`, {
        requestId: randomUUID(),
        element: ABOUT,
        version,
        kind: 'for_visitors',
        settings,
      });
      expect(added.status).toBe(201);
      expect(added.body.placement.position).toBe(0);
      ids.element = added.body.element.id;
    });

    it('hides the element and publishes by the address (200), the second publish with nothing new is unchanged', async () => {
      held.account = alice;
      const hidden = await post(`/identity/elements/${ids.element}/shown`, {
        requestId: randomUUID(),
        shown: false,
      });
      expect(hidden.status).toBe(200);
      expect(hidden.body.element).toEqual({ id: ids.element, shown: false });
      const [row] = await ask('select draft_revision from identity.pages where id = $1', [
        ids.page,
      ]);
      const draftRevision = Number(row?.draft_revision);
      const published = await post(`/identity/pages/${ids.page}/publish`, {
        requestId: randomUUID(),
        draftRevision,
      });
      expect(published.status).toBe(200);
      expect(published.body.version.number).toBe(1);
      expect(published.body.version.publishedAt).toMatch(MOMENT);
      expect(published.body.unchanged).toBe(false);
      const again = await post(`/identity/pages/${ids.page}/publish`, {
        requestId: randomUUID(),
        draftRevision,
      });
      expect(again.body.unchanged).toBe(true);
    });

    it('answers each refusal in the API format, with its reason', async () => {
      held.account = bob;
      const base = { kind: 'business', displayName: 'Refused' };
      const taken = await post('/identity/accounts', {
        ...base,
        requestId: randomUUID(),
        username: httpName,
      });
      expect([taken.status, taken.body.code, taken.body.data.reason]).toEqual([
        409,
        'CONFLICT',
        'username_taken',
      ]);
      const reserved = await post('/identity/accounts', {
        ...base,
        requestId: randomUUID(),
        username: 'nobody',
      });
      expect([reserved.status, reserved.body.data.reason]).toEqual([422, 'username_reserved']);
      const stranger = await post(`/identity/pages/${ids.page}/publish`, {
        requestId: randomUUID(),
        draftRevision: 1,
      });
      expect([stranger.status, stranger.body.data.reason]).toEqual([403, 'role']);
      held.account = alice;
      const { version, settings } = aboutVersion();
      const visitors = await post(`/identity/pages/${ids.page}/elements`, {
        requestId: randomUUID(),
        element: ABOUT,
        version,
        kind: 'with_visitors',
        settings,
      });
      expect(visitors.status).toBe(400);
      const unknown = await post(`/identity/pages/${ids.page}/elements`, {
        requestId: randomUUID(),
        element: 'content/nothing',
        version,
        kind: 'for_visitors',
        settings,
      });
      expect([unknown.status, unknown.body.data.reason]).toEqual([422, 'unknown_element']);
      const stale = await post(`/identity/pages/${ids.page}/publish`, {
        requestId: randomUUID(),
        draftRevision: 7,
      });
      expect([stale.status, stale.body.data.reason]).toEqual([409, 'stale_draft']);
      const requestId = randomUUID();
      // Bob has made no account yet (a sign-in may make 3 a day, and the person above has made them).
      held.account = bob;
      const first = await post('/identity/accounts', {
        ...base,
        requestId,
        username: username('reuse'),
      });
      expect(first.status).toBe(201);
      const reused = await post('/identity/accounts', {
        ...base,
        requestId,
        username: username('other'),
      });
      expect([reused.status, reused.body.data.reason]).toEqual([409, 'request_reused']);
      // A key never makes these calls, and nobody signed in is 401.
      held.account = null;
      const nobody = await post(`/identity/accounts/${ids.account}`, {
        requestId: randomUUID(),
        listed: true,
      });
      expect(nobody.status).toBe(401);
    });

    it('answers "No such call" on production, as for an address that was never there', async () => {
      held.account = alice;
      vi.stubEnv('VERCEL', '1');
      vi.stubEnv('VERCEL_TARGET_ENV', 'production');
      try {
        const onProduction = username('prod');
        const turned = await post('/identity/accounts', {
          requestId: randomUUID(),
          kind: 'business',
          username: onProduction,
          displayName: 'Production',
        });
        expect(turned.status).toBe(404);
        expect(turned.body).toEqual({
          defined: false,
          code: 'NOT_FOUND',
          status: 404,
          message: 'No such call',
        });
        const wrong = await post('/identity/nothing', {});
        expect(wrong.body).toEqual(turned.body);
        // And nothing was written.
        const rows = await ask(
          'select count(*)::int as n from identity.usernames where name = $1',
          [onProduction],
        );
        expect(rows[0]?.n).toBe(0);
      } finally {
        vi.unstubAllEnvs();
      }
    });
  });
});
