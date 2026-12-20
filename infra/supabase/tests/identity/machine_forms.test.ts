import { randomUUID } from 'node:crypto';
import { transaction } from '@hrizzup/db';
import { defaultSettings, findRecord } from '@hrizzup/elements';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PRINTED_TIME } from '../../../../product/packages/api/src/times.ts';
import type {
  DirectoryAnswer,
  PublicPageAnswer,
} from '../../../../product/web/lib/identity/answer.ts';
import type { FoundPage } from '../../../../product/web/lib/identity/forms/elements.ts';
import { jsonLdText, profileJsonLd } from '../../../../product/web/lib/identity/forms/jsonld.ts';
import { pageListOf, pageReadOf } from '../../../../product/web/lib/identity/forms/read.ts';
import { pageText } from '../../../../product/web/lib/identity/forms/text.ts';

/**
 * What the machine forms hold, built from what the database answers (docs/design/identity-machine.md, section 13, T42): the website's real
 * builders (`forms/text.ts`, `forms/jsonld.ts`, `forms/read.ts`, the ones the text route, the page's JSON-LD and the API's two reads call)
 * run on the real answers of `identity.public_page` and `identity.directory`, for every view of a business account that has a second member.
 *
 * The page: a root view showing element A, with B hidden, C for you only; D and H, both shown in the first publish, then D removed and H
 * switched to for-you (with `update_element`, the call the app makes) before the second; a listed view `work` with G; an unlisted view
 * `secret` with E; and F added after the second publish, so it is in the draft and never live. So D is in the version history and was
 * live, H was live and public in the first version, and neither is live now. Every word is unique to its element (`A-…`, `B-…`), so a
 * leak is found by its text. A second business account is unlisted and published. Then:
 *
 * - no form of any view holds B's, C's, D's, F's or H's words or IDs, or a member's sign-in ID or email;
 * - H, switched to for-you, is absent at once, before the publish that follows (data-model 4.11: "since the last Publish");
 * - A's words and ID are in the root view's forms, G's in `work`'s;
 * - E's words and ID, and the name `secret`, are in `secret`'s own forms only: never in the root's, `work`'s or the list's;
 * - the list holds the listed account and never the unlisted one;
 * - every time the API's two answers print has exactly three decimals (`PRINTED_TIME`).
 *
 * It runs inside `@hrizzup/database#test:db`, after the pgTAP tests, on the same database; files run one after another
 * (vitest.config.ts). Every call goes through `@hrizzup/db`'s `transaction()`, as the app's role with the claims set. The sign-ins this
 * makes are deleted at the end, and with them every account they made (the backstop trigger). The root `turbo.json` lists the builders,
 * the answer types and `times.ts` as inputs of this task, so a change to them runs it again (`.github/scripts/test_tests_follow_packages.py`).
 */

const address = process.env.TEST_DATABASE_URL;
if (!address) {
  throw new Error('Run these through `infra/slots/slot db test` (or `pnpm test:db`)');
}

const ORIGIN = 'https://staging.hrizzup.com';
const ABOUT = 'content/about-me-card';
const MOON = 'widgets/moon-phase';

let pool: pg.Pool;
let admin: pg.Client;
const signIns: string[] = [];
const names: string[] = [];

const hex = () => randomUUID().replaceAll('-', '').slice(0, 10);

/** Makes a confirmed sign-in, as Supabase Auth would (the test is the owner, which may write `auth.users`); its email is made up. */
async function signIn(label: string): Promise<{ id: string; email: string }> {
  const id = randomUUID();
  const email = `${label}-${id}@machine-forms.test`;
  await admin.query(
    'insert into auth.users (id, email, email_confirmed_at) values ($1, $2, now())',
    [id, email],
  );
  signIns.push(id);
  return { id, email };
}

/** An element's settings: the record's own defaults, with some slots set so its copy can be found in a form. */
function settingsOf(key: string, slots: Record<string, unknown>): string {
  const record = findRecord(key, 1);
  if (!record) throw new Error(`${key} is not in the library`);
  const defaults = defaultSettings(record) as { tokens: object; slots: Record<string, unknown> };
  return JSON.stringify({ ...defaults, slots: { ...defaults.slots, ...slots } });
}

/** One call of `identity.<name>` as a sign-in, in a transaction of its own. */
async function call<T>(
  who: string,
  name: string,
  args: unknown[],
  casts: string[] = [],
): Promise<T> {
  const marks = args.map((_, index) => `$${index + 1}${casts[index] ?? ''}`).join(', ');
  const result = await transaction(
    pool,
    (tx) => tx.query<{ answer: T }>(`select identity.${name}(${marks}) as answer`, args),
    { account: who },
  );
  return result.rows[0]?.answer as T;
}

/** What a visitor is answered at an address, from the owner's connection (anyone may ask `public_page`). */
async function visible(name: string, link: string | null): Promise<PublicPageAnswer> {
  const { rows } = await admin.query<{ answer: PublicPageAnswer }>(
    'select identity.public_page($1, $2) as answer',
    [name, link],
  );
  return rows[0]?.answer as PublicPageAnswer;
}

/** The whole public list, page by page (at most 20 pages of 100). */
async function everyDirectoryPage(): Promise<DirectoryAnswer[]> {
  const pages: DirectoryAnswer[] = [];
  let after: string | null = null;
  for (let at = 0; at < 20; at++) {
    const { rows } = await admin.query<{ answer: DirectoryAnswer }>(
      'select identity.directory($1::uuid, $2) as answer',
      [after, 100],
    );
    const page = rows[0]?.answer as DirectoryAnswer;
    pages.push(page);
    if (page.next === null) return pages;
    after = page.next;
  }
  throw new Error('The list has more than 20 pages: this test can not read it to its end');
}

/** Every form of one found view, as the website's builders write it, under the name of the form. */
function formsOf(answer: PublicPageAnswer): { text: string; jsonld: string; read: string } {
  if (!answer.found) throw new Error('The view is not found, so it has no forms');
  const found = answer as FoundPage;
  return {
    text: pageText(found, ORIGIN),
    jsonld: jsonLdText(profileJsonLd(found, ORIGIN)),
    read: JSON.stringify(pageReadOf(found, ORIGIN)),
  };
}

type Fixture = {
  name: string;
  members: { id: string; email: string }[];
  words: Record<'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h', string>;
  ids: Record<'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h', string>;
  other: { name: string; word: string };
  /** The root view's forms after the first publish, while D and H were live and public: they prove the later absences mean something. */
  firstPublish: string;
  /** The root view's forms after H was switched to for-you and before the publish that follows. */
  switched: string;
  /** How many published versions of the page hold D's ID, and how many of those the live one is (0 or 1). */
  history: { holdingD: number; liveHoldsD: boolean };
};

let fixture: Fixture;

beforeAll(async () => {
  pool = new pg.Pool({ connectionString: address, max: 4, application_name: 'machine-forms-test' });
  admin = new pg.Client({ connectionString: address, application_name: 'machine-forms-admin' });
  await admin.connect();

  const owner = await signIn('owner');
  const second = await signIn('second');
  const name = `mach${hex()}`;
  const otherName = `unlisted${hex()}`;
  names.push(name, otherName);

  const made = await call<{
    account: { id: string };
    page: { id: string };
    root_link: { id: string };
  }>(owner.id, 'create_account', [randomUUID(), 'business', name, 'Machine Forms Ltd']);
  // A second member (a role of its own), added by the owner of the database as the app has no call for it.
  await admin.query(
    "insert into identity.account_members (account_id, account_kind, user_id, role) values ($1, 'business', $2, 'editor')",
    [made.account.id, second.id],
  );
  const pageId = made.page.id;

  const words = {
    a: `A-${hex()}`,
    b: `B-${hex()}`,
    c: `C-${hex()}`,
    d: `D-${hex()}`,
    e: `E-${hex()}`,
    f: `F-${hex()}`,
    g: `G-${hex()}`,
    h: `H-${hex()}`,
  };
  const link = async (slug: string, title: string, listed: boolean): Promise<string> =>
    (
      await call<{ link: { id: string } }>(owner.id, 'add_link', [
        randomUUID(),
        pageId,
        slug,
        title,
        listed,
      ])
    ).link.id;
  const work = await link('work', 'Work', true);
  const secret = await link('secret', 'Not for the list', false);
  const add = async (
    element: string,
    kind: string,
    slots: Record<string, unknown>,
    linkId: string,
  ): Promise<string> =>
    (
      await call<{ element: { id: string } }>(
        owner.id,
        'add_element',
        [randomUUID(), pageId, element, 1, kind, settingsOf(element, slots), linkId, null],
        ['', '', '', '', '', '::jsonb'],
      )
    ).element.id;
  const publishNow = async (): Promise<void> => {
    const draft = await call<{ page: { draft_revision: number } }>(owner.id, 'draft', [pageId]);
    await call(owner.id, 'publish', [randomUUID(), pageId, draft.page.draft_revision]);
  };
  const ids = {
    a: await add(ABOUT, 'for_visitors', { name: words.a }, made.root_link.id),
    b: await add(ABOUT, 'for_visitors', { name: words.b }, made.root_link.id),
    c: await add(MOON, 'for_you', { title: words.c }, made.root_link.id),
    d: await add(ABOUT, 'for_visitors', { name: words.d }, made.root_link.id),
    e: await add(ABOUT, 'for_visitors', { name: words.e }, secret),
    g: await add(ABOUT, 'for_visitors', { name: words.g }, work),
    h: await add(ABOUT, 'for_visitors', { name: words.h }, made.root_link.id),
    f: '',
  };
  await call(owner.id, 'set_shown', [randomUUID(), ids.b, false]);
  // The first publish: D and H are live and public in it.
  await publishNow();
  const firstPublish = JSON.stringify(Object.values(formsOf(await visible(name, null))));
  // Then D is removed and H is switched to for-you (a new element has revision 1), and the second publish follows.
  await call(owner.id, 'remove_element', [randomUUID(), ids.d]);
  await call(
    owner.id,
    'update_element',
    [randomUUID(), ids.h, 1, JSON.stringify({ kind: 'for_you' })],
    ['', '', '', '::jsonb'],
  );
  // A live element switched to for-you is withheld at once, before any publish (data-model 4.11).
  const switched = JSON.stringify(Object.values(formsOf(await visible(name, null))));
  await publishNow();
  // After the second publish: F is in the draft only, never live.
  ids.f = await add(ABOUT, 'for_visitors', { name: words.f }, made.root_link.id);
  const { rows: held } = await admin.query<{ holding: number; live: boolean }>(
    `select count(*)::int as holding, coalesce(bool_or(v.id = p.live_version_id), false) as live
     from identity.page_versions v join identity.pages p on p.id = v.page_id
     where v.page_id = $1 and v.snapshot::text like '%' || $2 || '%'`,
    [pageId, ids.d],
  );

  // A second account, unlisted and published: it is in no list.
  const stranger = await signIn('stranger');
  const other = await call<{
    account: { id: string };
    page: { id: string };
    root_link: { id: string };
  }>(stranger.id, 'create_account', [randomUUID(), 'business', otherName, 'Unlisted Ltd']);
  await call(
    stranger.id,
    'update_account',
    [randomUUID(), other.account.id, JSON.stringify({ listed: false })],
    ['', '', '::jsonb'],
  );
  const otherWord = `U-${hex()}`;
  await call(
    stranger.id,
    'add_element',
    [
      randomUUID(),
      other.page.id,
      ABOUT,
      1,
      'for_visitors',
      settingsOf(ABOUT, { name: otherWord }),
      other.root_link.id,
      null,
    ],
    ['', '', '', '', '', '::jsonb'],
  );
  const otherDraft = await call<{ page: { draft_revision: number } }>(stranger.id, 'draft', [
    other.page.id,
  ]);
  await call(stranger.id, 'publish', [randomUUID(), other.page.id, otherDraft.page.draft_revision]);

  fixture = {
    name,
    members: [owner, second],
    words,
    ids,
    other: { name: otherName, word: otherWord },
    firstPublish,
    switched,
    history: { holdingD: held[0]?.holding ?? 0, liveHoldsD: held[0]?.live ?? false },
  };
});

afterAll(async () => {
  try {
    if (signIns.length > 0) {
      // Deleting a sign-in deletes every account it owned: the backstop (data model, section 4.3).
      await admin.query('delete from auth.users where id = any($1::uuid[])', [signIns]);
      // The held names go too, so a database that is not rebuilt between runs (a local one) can run this again.
      await admin.query(
        "delete from identity.usernames where name = any($1::text[]) and state = 'held' and account_id is null",
        [names],
      );
    }
  } finally {
    await admin.end();
    await pool.end();
  }
});

describe('the machine forms, built from the database’s own answers', () => {
  it('hold the shown element’s words and ID in the root view and the listed view’s own in `work`', async () => {
    const root = formsOf(await visible(fixture.name, null));
    expect(root.text).toContain(fixture.words.a);
    expect(root.read).toContain(fixture.words.a);
    expect(root.read).toContain(fixture.ids.a);
    expect(root.text.startsWith('# Machine Forms Ltd\n')).toBe(true);
    expect(root.text).toContain('Listed: yes');
    expect(root.read).toContain('"noindex":false');
    expect(root.read).toContain(`/${fixture.name}/work`);
    const work = formsOf(await visible(fixture.name, 'work'));
    expect(work.text).toContain(fixture.words.g);
    expect(work.read).toContain(fixture.ids.g);
    expect(work.text, "the root's element is not on another view").not.toContain(fixture.words.a);
  });

  it('had D and H live and public in the first publish, and D is in the version history only, so their absence below is earned', () => {
    for (const shown of ['d', 'h'] as const) {
      expect(fixture.firstPublish, `${shown}'s words, live in the first version`).toContain(
        fixture.words[shown],
      );
      expect(fixture.firstPublish, `${shown}'s ID, live in the first version`).toContain(
        fixture.ids[shown],
      );
    }
    expect(fixture.history.holdingD, 'a published version holds D').toBeGreaterThanOrEqual(1);
    expect(fixture.history.liveHoldsD, 'but the live version does not').toBe(false);
  });

  it('withhold an element switched to for-you at once, before the next publish, and after it', async () => {
    expect(fixture.switched, 'H, still in the live version, is withheld').not.toContain(
      fixture.words.h,
    );
    expect(fixture.switched).not.toContain(fixture.ids.h);
    expect(fixture.switched, "the page itself is still there: A's words").toContain(
      fixture.words.a,
    );
    for (const slug of [null, 'work', 'secret']) {
      for (const [form, text] of Object.entries(formsOf(await visible(fixture.name, slug)))) {
        expect(text, `${slug ?? '(root)'} ${form}: H's words`).not.toContain(fixture.words.h);
        expect(text, `${slug ?? '(root)'} ${form}: H's ID`).not.toContain(fixture.ids.h);
      }
    }
  });

  it('never hold what is hidden, for you, removed or switched since, not yet published, or who the members are', async () => {
    for (const slug of [null, 'work', 'secret']) {
      const forms = formsOf(await visible(fixture.name, slug));
      for (const [form, text] of Object.entries(forms)) {
        const where = `${slug ?? '(root)'} ${form}`;
        for (const never of ['b', 'c', 'd', 'f', 'h'] as const) {
          expect(text, `${where}: ${never} words`).not.toContain(fixture.words[never]);
          expect(text, `${where}: ${never} ID`).not.toContain(fixture.ids[never]);
        }
        for (const member of fixture.members) {
          expect(text, `${where}: a member's sign-in ID`).not.toContain(member.id);
          expect(text, `${where}: a member's email`).not.toContain(member.email);
          expect(text, `${where}: a member's email's domain`).not.toContain('machine-forms.test');
        }
      }
    }
  });

  it('hold the unlisted view’s words and ID in its own forms only, and say it is not listed', async () => {
    const own = formsOf(await visible(fixture.name, 'secret'));
    expect(own.text).toContain(fixture.words.e);
    expect(own.read).toContain(fixture.ids.e);
    expect(own.text).toContain('Listed: no');
    expect(own.read).toContain('"noindex":true');
    for (const slug of [null, 'work']) {
      for (const [form, text] of Object.entries(formsOf(await visible(fixture.name, slug)))) {
        const where = `${slug ?? '(root)'} ${form}`;
        expect(text, `${where}: the unlisted view's words`).not.toContain(fixture.words.e);
        expect(text, `${where}: the unlisted view's ID`).not.toContain(fixture.ids.e);
        expect(text, `${where}: the unlisted view's name`).not.toContain('secret');
        expect(text, `${where}: the unlisted view's title`).not.toContain('Not for the list');
      }
    }
  });

  it('list the listed account and never the unlisted one, with nothing of either’s words', async () => {
    const pages = await everyDirectoryPage();
    const list = pages.flatMap((page) => pageListOf(page, ORIGIN).pages);
    expect(list.map((one) => one.username)).toContain(fixture.name);
    expect(list.map((one) => one.username)).not.toContain(fixture.other.name);
    const mine = list.find((one) => one.username === fixture.name);
    expect(mine).toMatchObject({
      displayName: 'Machine Forms Ltd',
      kind: 'business',
      address: `${ORIGIN}/${fixture.name}`,
      text: `${ORIGIN}/${fixture.name}.md`,
    });
    const said = JSON.stringify(pages.map((page) => pageListOf(page, ORIGIN)));
    for (const never of [
      ...Object.values(fixture.words),
      ...Object.values(fixture.ids),
      fixture.other.name,
      fixture.other.word,
      'secret',
      ...fixture.members.flatMap((member) => [member.id, member.email]),
    ]) {
      expect(said, 'the list holds no word, ID, view or member').not.toContain(never);
    }
  });

  it('print every time with exactly three decimals, in the page read and in the list', async () => {
    const found = (await visible(fixture.name, null)) as FoundPage;
    const read = pageReadOf(found, ORIGIN);
    expect(read.account.createdAt).toMatch(PRINTED_TIME);
    expect(read.version.publishedAt).toMatch(PRINTED_TIME);
    for (const page of await everyDirectoryPage()) {
      for (const one of pageListOf(page, ORIGIN).pages)
        expect(one.publishedAt).toMatch(PRINTED_TIME);
    }
    // The page's own JSON-LD prints them the same way.
    const profile = profileJsonLd(found, ORIGIN);
    expect(profile.dateCreated).toMatch(PRINTED_TIME);
    expect(profile.dateModified).toMatch(PRINTED_TIME);
  });

  it('answer the unlisted account’s page as not listed, to its own name, and keep its words off the list', async () => {
    const forms = formsOf(await visible(fixture.other.name, null));
    expect(forms.text).toContain(fixture.other.word);
    expect(forms.text).toContain('Listed: no');
    expect(forms.read).toContain('"listed":false');
  });
});
