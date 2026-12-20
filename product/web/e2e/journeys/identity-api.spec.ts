import { randomUUID } from 'node:crypto';
import { defaultSettings, findRecord } from '@hrizzup/elements';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { call } from '../support/quiet-request.ts';
import { newRunTrader, runKey } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: identity's five write calls (docs/design/pages.md, sections 6 and 10, T17; P1.4a), over HTTP as the website and the
 * app call them, on every pull request's preview. It proves on the real thing what the in-process tests (lib/identity/
 * calls.db.test.ts) can't: that Vercel's route serves them, that the purge after each write is taken by the edge (or says
 * it will be within the hour), and that the address, the cookie session and the answers are the contract's.
 *
 * 1. The five calls answer as the contract says: a business account (made, then unlisted), an element added and shown or
 *    hidden, the draft published, a second publish with nothing new `unchanged`, and a request ID sent again answered the same.
 * 2. Each refusal: a taken name (the test's own new name created a second time with a new request ID, never a page file's name:
 *    409 `username_taken`), a reserved name (`nobody`, 422 `username_reserved`), `with_visitors` (400), an element the library
 *    doesn't have (422 `unknown_element`), a kind its record doesn't allow (422 `kind_not_allowed`), a stale revision (409
 *    `stale_draft`) and a request ID used for another request (409 `request_reused`).
 * 3. Nobody signed in is 401 on every call.
 *
 * Each test makes its own sign-in (support/run.ts, `newRunTrader`), so a retry meets no limit of an earlier try (three new
 * accounts a day, one person account), and every account is a business named `run_` + this run's key + 4 random characters,
 * "Check run", made unlisted before anything else: no check ever makes a page file's name, and no run account enters a list.
 * They are kept, as every run account is. It only calls the API and never opens a page, so it is tagged `@api-only` and runs
 * once, in Chromium (support/api-only.ts). A key's text, a session and a cookie are never printed: every call goes through
 * support/quiet-request.ts, whose failures name only the method and the path.
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;

const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PUBLIC_PAGE = ['updated', 'within_an_hour', 'unchanged'];
const ABOUT = 'content/about-me-card';

type Body = Record<string, unknown>;
type Fields = Record<string, unknown>;

/** What an answer says about a refusal, for a failure's message: the reason and the words (the API's, never a secret). */
const why = (answer: { body: Body }) =>
  JSON.stringify({ data: answer.body.data, message: answer.body.message });

/** `run_` + the 8 hex characters that end this run's key + 4 random ones: 16 characters, username-shaped. */
const runName = () => `run_${runKey().slice(-8)}${randomUUID().replaceAll('-', '').slice(0, 4)}`;

/** The fields of an object in an answer, read as a record (the answer is JSON, so it is one or it isn't there). */
const fieldsOf = (value: unknown): Fields =>
  value !== null && typeof value === 'object' ? (value as Fields) : {};

/** The about card with its own default settings: what a person's first element is. */
function aboutSettings() {
  const record = findRecord(ABOUT, 1);
  if (!record) throw new Error(`${ABOUT} is not in the library`);
  return defaultSettings(record);
}

describeApiOnly("identity's write calls", () => {
  test.skip(
    () => environment() === 'production',
    "Identity doesn't exist on production until launch",
  );
  // Writes: a check run owns what it changes and writes only through its own preview (CLAUDE.md, "How checks
  // behave"); staging's firewall lets only browsers write to its typed API.
  test.skip(
    () => environment() === 'staging',
    "Staging's firewall lets only browsers write; the checks run this on previews",
  );

  test('the five calls answer as the contract says, and a repeated request is answered the same', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    test.setTimeout(120_000);
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const { as } = await newRunTrader(keys, playwright, baseURL, engine, 'id-api');
    const name = runName();

    // 1. create: 201, a business, owned, with its page and root link; said to be seen now, or within the hour.
    const requestId = randomUUID();
    const create = { requestId, kind: 'business', username: name, displayName: 'Check run' };
    const created = await call(as, 'POST', '/api/v1/identity/accounts', create);
    expect(created.status, `create: ${why(created)}`).toBe(201);
    expect(created.headers['cache-control'], 'an answer is never kept').toBe('private, no-store');
    const account = fieldsOf(created.body.account);
    expect(account).toMatchObject({
      kind: 'business',
      username: name,
      displayName: 'Check run',
      listed: true,
      claimed: true,
    });
    expect(account.id).toMatch(UUID);
    expect(account.createdAt).toMatch(MOMENT);
    expect(created.body.role).toBe('owner');
    expect(fieldsOf(created.body.page).id).toMatch(UUID);
    expect(fieldsOf(created.body.rootLink).id).toMatch(UUID);
    expect(PUBLIC_PAGE).toContain(created.body.publicPage);
    expect(created.body, 'no bookkeeping of the database leaves').not.toHaveProperty('purge');
    const accountId = String(account.id);
    const pageId = String(fieldsOf(created.body.page).id);

    // The same request again is the stored answer: the same account, the same page.
    const again = await call(as, 'POST', '/api/v1/identity/accounts', create);
    expect(again.status, `create again: ${why(again)}`).toBe(201);
    expect(fieldsOf(again.body.account).id).toBe(accountId);
    expect(fieldsOf(again.body.page).id).toBe(pageId);

    // 2. update: the account is made unlisted before anything else, so it never enters a list.
    const updated = await call(as, 'POST', `/api/v1/identity/accounts/${accountId}`, {
      requestId: randomUUID(),
      listed: false,
    });
    expect(updated.status, `update: ${why(updated)}`).toBe(200);
    expect(fieldsOf(updated.body.account)).toMatchObject({ id: accountId, listed: false });
    expect(PUBLIC_PAGE).toContain(updated.body.publicPage);

    // 3. add: 201, first on the page's root link, a draft nobody sees yet.
    const added = await call(as, 'POST', `/api/v1/identity/pages/${pageId}/elements`, {
      requestId: randomUUID(),
      element: ABOUT,
      version: 1,
      kind: 'for_visitors',
      settings: aboutSettings(),
    });
    expect(added.status, `add: ${why(added)}`).toBe(201);
    const element = fieldsOf(added.body.element);
    expect(element.id).toMatch(UUID);
    expect(element.revision).toBe(1);
    expect(fieldsOf(added.body.placement).position).toBe(0);
    expect(fieldsOf(added.body.placement).linkId).toMatch(UUID);
    const draftRevision = Number(fieldsOf(added.body.page).draftRevision);
    expect(draftRevision).toBeGreaterThanOrEqual(1);
    expect(PUBLIC_PAGE).toContain(added.body.publicPage);

    // 4. setShown: hidden, then shown again.
    for (const shown of [false, true]) {
      const set = await call(as, 'POST', `/api/v1/identity/elements/${String(element.id)}/shown`, {
        requestId: randomUUID(),
        shown,
      });
      expect(set.status, `setShown ${shown}: ${why(set)}`).toBe(200);
      expect(fieldsOf(set.body.element)).toEqual({ id: element.id, shown });
      expect(PUBLIC_PAGE).toContain(set.body.publicPage);
    }

    // 5. publish: the first version, its time with three decimals; the same request again is the same version.
    const publish = { requestId: randomUUID(), draftRevision };
    const published = await call(as, 'POST', `/api/v1/identity/pages/${pageId}/publish`, publish);
    expect(published.status, `publish: ${why(published)}`).toBe(200);
    expect(fieldsOf(published.body.version).number).toBe(1);
    expect(fieldsOf(published.body.version).publishedAt).toMatch(MOMENT);
    expect(published.body.unchanged).toBe(false);
    expect(PUBLIC_PAGE).toContain(published.body.publicPage);
    const republished = await call(as, 'POST', `/api/v1/identity/pages/${pageId}/publish`, publish);
    expect(republished.status).toBe(200);
    expect(republished.body.version).toEqual(published.body.version);

    // A new request with nothing new in the draft changes nothing visitors see.
    const nothing = await call(as, 'POST', `/api/v1/identity/pages/${pageId}/publish`, {
      requestId: randomUUID(),
      draftRevision,
    });
    expect(nothing.status, `publish with nothing new: ${why(nothing)}`).toBe(200);
    expect(nothing.body.unchanged).toBe(true);
    expect(fieldsOf(nothing.body.version).number).toBe(1);
  });

  test('refuses each wrong request in the API format, with its reason', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    test.setTimeout(120_000);
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const { as } = await newRunTrader(keys, playwright, baseURL, engine, 'id-api');
    const name = runName();
    const make = (username: string, requestId = randomUUID()) =>
      call(as, 'POST', '/api/v1/identity/accounts', {
        requestId,
        kind: 'business',
        username,
        displayName: 'Check run',
      });
    /** The reason an answer gives for its refusal. */
    const reason = (answer: { body: Body }) => fieldsOf(answer.body.data).reason;

    const created = await make(name);
    expect(created.status, `create: ${why(created)}`).toBe(201);
    const account = fieldsOf(created.body.account);
    const pageId = String(fieldsOf(created.body.page).id);
    const unlisted = await call(as, 'POST', `/api/v1/identity/accounts/${String(account.id)}`, {
      requestId: randomUUID(),
      listed: false,
    });
    expect(unlisted.status, `update: ${why(unlisted)}`).toBe(200);

    // A taken name: the test's own, made a second time with a new request ID.
    const taken = await make(name);
    expect([taken.status, taken.body.code, reason(taken)], why(taken)).toEqual([
      409,
      'CONFLICT',
      'username_taken',
    ]);

    // A reserved name, and a name that is no username's shape.
    const reserved = await make('nobody');
    expect([reserved.status, reserved.body.code, reason(reserved)], why(reserved)).toEqual([
      422,
      'REFUSED',
      'username_reserved',
    ]);
    const shaped = await make('a__b');
    expect(shaped.status, why(shaped)).toBe(400);

    // A request ID used for another request.
    const requestId = randomUUID();
    const first = await make(runName(), requestId);
    expect(first.status, `a second account: ${why(first)}`).toBe(201);
    const reused = await make(runName(), requestId);
    expect([reused.status, reused.body.code, reason(reused)], why(reused)).toEqual([
      409,
      'CONFLICT',
      'request_reused',
    ]);

    // The elements: with_visitors is outside the input (400), and the library is checked before the database.
    const add = (fields: Fields) =>
      call(as, 'POST', `/api/v1/identity/pages/${pageId}/elements`, {
        requestId: randomUUID(),
        element: ABOUT,
        version: 1,
        kind: 'for_visitors',
        settings: aboutSettings(),
        ...fields,
      });
    const visitors = await add({ kind: 'with_visitors' });
    expect(visitors.status, why(visitors)).toBe(400);
    const unknown = await add({ element: 'content/not-in-the-library' });
    expect([unknown.status, reason(unknown)], why(unknown)).toEqual([422, 'unknown_element']);
    const notAllowed = await add({ kind: 'for_you' });
    expect([notAllowed.status, reason(notAllowed)], why(notAllowed)).toEqual([
      422,
      'kind_not_allowed',
    ]);
    const badSettings = await add({ settings: { tokens: {}, slots: { name: 42 } } });
    expect(badSettings.status, why(badSettings)).toBe(400);

    // A stale revision: one the page has not reached.
    const added = await add({});
    expect(added.status, `add: ${why(added)}`).toBe(201);
    const revision = Number(fieldsOf(added.body.page).draftRevision);
    const stale = await call(as, 'POST', `/api/v1/identity/pages/${pageId}/publish`, {
      requestId: randomUUID(),
      draftRevision: revision + 5,
    });
    expect([stale.status, stale.body.code, reason(stale)], why(stale)).toEqual([
      409,
      'CONFLICT',
      'stale_draft',
    ]);
  });

  test('answers 401 to nobody signed in, on every call', async ({
    playwright,
    baseURL,
    browserName,
  }) => {
    const engine = browserName as Engine;
    const anyone = await playwright.request.newContext({
      ...(baseURL ? { baseURL } : {}),
      storageState: signedOutState(engine),
    });
    const someone = randomUUID();
    const calls: Array<[string, Fields]> = [
      [
        '/api/v1/identity/accounts',
        {
          requestId: randomUUID(),
          kind: 'business',
          username: runName(),
          displayName: 'Check run',
        },
      ],
      [`/api/v1/identity/accounts/${someone}`, { requestId: randomUUID(), listed: false }],
      [
        `/api/v1/identity/pages/${someone}/elements`,
        {
          requestId: randomUUID(),
          element: ABOUT,
          version: 1,
          kind: 'for_visitors',
          settings: aboutSettings(),
        },
      ],
      [`/api/v1/identity/elements/${someone}/shown`, { requestId: randomUUID(), shown: false }],
      [`/api/v1/identity/pages/${someone}/publish`, { requestId: randomUUID(), draftRevision: 1 }],
    ];
    try {
      for (const [path, data] of calls) {
        const answer = await call(anyone, 'POST', path, data);
        expect(answer.status, `${path}, signed out`).toBe(401);
        expect(answer.body.code, `${path}, signed out`).toBe('UNAUTHORIZED');
        expect(answer.headers['cache-control'], `${path}, signed out`).toBe('private, no-store');
      }
    } finally {
      await anyone.dispose();
    }
  });
});
