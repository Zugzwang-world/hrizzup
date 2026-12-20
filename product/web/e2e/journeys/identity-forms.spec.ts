import { randomUUID } from 'node:crypto';
import { defaultSettings, findRecord } from '@hrizzup/elements';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { APIRequestContext, PlaywrightWorkerArgs, TestInfo } from '@playwright/test';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { describeRead, judgeReads, type Read } from '../support/identity.ts';
import { call, fetchThrough, quiet } from '../support/quiet-request.ts';
import { newRunTrader, runKey } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: a publish and a hide each clear a page's machine forms at once, and nothing private reaches them (docs/design/identity-machine.md,
 * section 13, T44; docs/design/pages.md, section 12, R1 to R3). The same three phases as T19's (journeys/identity-pages.spec.ts), read at
 * two other addresses, each test from its own fresh sign-in and its own unlisted business account:
 *
 * 1. **`/<run>.md`, the text version** (an ISR route handler, tagged by `tagPage`): the unpublished page read until its 404 is the edge's
 *    copy (`x-vercel-cache: HIT`); element A (visible) and element C (for you) added and published; B added and published; A hidden.
 * 2. **`GET /api/v1/identity/pages/<run>`, the API's read** (an `everyCall` answer cached by its `Vercel-CDN-Cache-Control` and tagged):
 *    the same phases, starting from an uncached 404, since the API never keeps an error.
 *
 * Each phase is read one request at a time, 250 ms apart, for 6 seconds from the write's answer, and judged by section 12's rules
 * (`judgeReads`, support/identity.ts): R1, the first read showing the change was sent within 1,500 ms and was rendered (`REVALIDATED` or
 * `MISS`), never a kept copy; R2, on the edge, every read from 2,000 ms on shows it; R3, every flip-back before that is reported (console
 * and annotation: when it was sent, `x-vercel-cache`, `x-vercel-id`, `age`), never dropped. A phase's problems are asserted once, after
 * the hide, so one run reports all three; a phase in which no read showed the change stops the test, since the next can't start. Where
 * there is no edge (this Mac's `next start`) the cache words are skipped and the strict off-edge rule holds.
 *
 * Never present, in any read of either address and in the page's `identity_pages_get` answer after the hide: C's words and C's ID. The
 * text version and the API both say the account is unlisted (`Listed: no`, `X-Robots-Tag: noindex`; `noindex: true`).
 *
 * Every name is the run's own (`run_…`), every account kept, as every run account is. Only calls and reads over HTTP, so it is
 * `@api-only` and runs once, in Chromium; it is skipped on production, where identity doesn't exist until launch, and on staging, whose
 * firewall lets only browsers write. A key, a session or a cookie is never printed.
 */

const environment = () => process.env.SCREEN_CHECK_ENVIRONMENT;
/** Vercel serves every environment but this Mac's own. */
const onEdge = () => environment() !== 'development';

const ABOUT = 'content/about-me-card';
const MOON = 'widgets/moon-phase';
const POLL_MS = 250;
const WINDOW_MS = 6000;

type Body = Record<string, unknown>;
const fieldsOf = (value: unknown): Body =>
  value !== null && typeof value === 'object' ? (value as Body) : {};
const why = (answer: { body: Body }) =>
  JSON.stringify({ data: answer.body.data, message: answer.body.message });
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** An element's settings: the record's own defaults, with some slots set so the copy can be found in a read. */
function settingsOf(key: string, slots: Record<string, unknown>) {
  const record = findRecord(key, 1);
  if (!record) throw new Error(`${key} is not in the library`);
  const defaults = defaultSettings(record) as { tokens: object; slots: Record<string, unknown> };
  return { ...defaults, slots: { ...defaults.slots, ...slots } };
}

/** `run_` + the 8 hex characters that end this run's key + 4 random ones: 16 characters, username-shaped. */
const runName = () => `run_${runKey().slice(-8)}${randomUUID().replaceAll('-', '').slice(0, 4)}`;
const hex = () => randomUUID().replaceAll('-', '').slice(0, 8);

/** What a read of one address gave: the purge test's `Read`, and the headers it answered with. */
type Got = Read & { headers: Record<string, string> };

/** The two addresses this journey reads, and what each says about itself. */
type Form = {
  /** The test's purpose in the run's account address (`runAddress`: a letter, then letters, digits and dashes, 15 at most). */
  purpose: string;
  label: string;
  path: (name: string) => string;
  /** Whether the unpublished page's first answer is one the edge keeps (a text copy is; an API error never is). */
  keepsNotFound: boolean;
  /** Checks a found read says the account is unlisted, in the form's own words. */
  unlisted: (read: Got) => void;
};

const FORMS: readonly Form[] = [
  {
    purpose: 'id-text',
    label: 'text version',
    path: (name) => `/${name}.md`,
    keepsNotFound: true,
    unlisted: (read) => {
      expect(read.text, 'the text version says the account is unlisted').toContain('Listed: no');
      expect(read.headers['x-robots-tag'], 'and asks to be kept out of results').toContain(
        'noindex',
      );
    },
  },
  {
    purpose: 'id-read',
    label: 'API read',
    path: (name) => `/api/v1/identity/pages/${name}`,
    keepsNotFound: false,
    unlisted: (read) => {
      expect(fieldsOf(JSON.parse(read.text)).noindex, "the API's `noindex`").toBe(true);
    },
  },
];

/** What a test is given that this journey uses. */
type Args = {
  playwright: PlaywrightWorkerArgs['playwright'];
  baseURL: string | undefined;
  browserName: string;
};

async function runForm(form: Form, { playwright, baseURL, browserName }: Args, testInfo: TestInfo) {
  const keys = stagingKeys();
  if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
  const engine = browserName as Engine;
  const { as } = await newRunTrader(keys, playwright, baseURL, engine, form.purpose);
  const visitor: APIRequestContext = await playwright.request.newContext({
    ...(baseURL ? { baseURL } : {}),
    storageState: signedOutState(engine),
  });
  const clients: Client[] = [];
  try {
    const name = runName();
    const path = form.path(name);

    /** One read of the form's address as a visitor: no browser cache, no session, nothing but the bypass cookie of a protected preview. */
    const readOnce = async (): Promise<Omit<Got, 'sentAt'>> => {
      const answer = await quiet(visitor).get(path, { maxRedirects: 0 });
      const headers = answer.headers();
      return {
        status: answer.status(),
        headers,
        cache: headers['x-vercel-cache'],
        id: headers['x-vercel-id'],
        age: headers.age,
        text: await answer.text(),
      };
    };

    /** Reads the address until `done` holds (at most 10 reads, 500 ms apart): how a test gets a copy into the edge. */
    const readUntil = async (done: (read: Omit<Got, 'sentAt'>) => boolean) => {
      let last = await readOnce();
      for (let i = 1; i < 10 && !done(last); i++) {
        await sleep(500);
        last = await readOnce();
      }
      return last;
    };

    /** Every read of every phase: the never-present checks run over all of them. */
    const everyRead: Got[] = [];
    /** The problems of every phase, so a run reports all three; asserted once, after the last. */
    const problems: string[] = [];

    /**
     * Section 12's rules R1 to R3, after `write` answered: reads from that moment one at a time, each sent 250 ms after the one before
     * was sent (or as soon as that one has answered), until 6,000 ms after the answer, judged by `judgeReads`. It prints and annotates
     * each flip-back, adds the phase's problems to `problems` and asserts only when no read showed the change.
     */
    const readsAfter = async (label: string, isNew: (read: Read) => boolean) => {
      const answered = Date.now();
      const reads: Got[] = [];
      let next = answered;
      while (Date.now() - answered <= WINDOW_MS) {
        const wait = next - Date.now();
        if (wait > 0) await sleep(wait);
        const sentAt = Date.now() - answered;
        next = Date.now() + POLL_MS;
        reads.push({ sentAt, ...(await readOnce()) });
      }
      everyRead.push(...reads);
      const judged = judgeReads(reads, isNew, onEdge());
      const tag = `${form.label}, ${label}`;
      console.log(
        `${tag}: the first read showing the change was sent ${judged.firstNewMs} ms after the write answered (${reads.length} reads)`,
      );
      testInfo.annotations.push({
        type: tag,
        description: `first new read sent ${judged.firstNewMs} ms after the answer`,
      });
      for (const flip of judged.flipBacks) {
        const report = `flip-back at ${flip.sentAt} ms: ${describeRead(flip)}`;
        console.log(`${tag}: ${report}`);
        testInfo.annotations.push({ type: tag, description: report });
      }
      const found = judged.problems.map((problem) => `${tag}: ${problem}`);
      // Printed as found, so a later step that fails first doesn't hide them.
      for (const line of found) console.log(`PROBLEM ${line}`);
      // With no new read there is nothing for the next phase to start from.
      if (judged.firstNewMs === null) expect(found, found.join('; ')).toEqual([]);
      problems.push(...found);
      return reads;
    };

    // A business account, made unlisted before anything else: it enters no list, and its forms say so.
    const created = await call(as, 'POST', '/api/v1/identity/accounts', {
      requestId: randomUUID(),
      kind: 'business',
      username: name,
      displayName: 'Check run',
    });
    expect(created.status, `create: ${why(created)}`).toBe(201);
    const accountId = String(fieldsOf(created.body.account).id);
    const pageId = String(fieldsOf(created.body.page).id);
    const unlisted = await call(as, 'POST', `/api/v1/identity/accounts/${accountId}`, {
      requestId: randomUUID(),
      listed: false,
    });
    expect(unlisted.status, `update: ${why(unlisted)}`).toBe(200);

    // Nothing is published, so the address is "not found" for everyone. A text copy of that is the edge's; an API error never is.
    const missing = await readUntil(
      (read) => read.status === 404 && (!onEdge() || !form.keepsNotFound || read.cache === 'HIT'),
    );
    expect(missing.status, `${path} before any publish`).toBe(404);
    if (onEdge()) {
      if (form.keepsNotFound) {
        expect(missing.cache, `${path}: the 404 is the edge's copy`).toBe('HIT');
      } else {
        expect(missing.cache, `${path}: an error is never kept`).not.toBe('HIT');
      }
    }

    // Element A (visible) and element C (for you), then publish.
    const a = hex();
    const c = hex();
    const add = (element: string, kind: string, slots: Record<string, unknown>) =>
      call(as, 'POST', `/api/v1/identity/pages/${pageId}/elements`, {
        requestId: randomUUID(),
        element,
        version: 1,
        kind,
        settings: settingsOf(element, slots),
      });
    const addedA = await add(ABOUT, 'for_visitors', { name: `A-${a}` });
    expect(addedA.status, `add A: ${why(addedA)}`).toBe(201);
    const idA = String(fieldsOf(addedA.body.element).id);
    const addedC = await add(MOON, 'for_you', { title: `C-${c}` });
    expect(addedC.status, `add C: ${why(addedC)}`).toBe(201);
    const idC = String(fieldsOf(addedC.body.element).id);
    const publish = async (draftRevision: unknown) => {
      const done = await call(as, 'POST', `/api/v1/identity/pages/${pageId}/publish`, {
        requestId: randomUUID(),
        draftRevision: Number(draftRevision),
      });
      expect(done.status, `publish: ${why(done)}`).toBe(200);
      expect(done.body.publicPage, 'a publish is taken by the edge').toBe('updated');
    };
    await publish(fieldsOf(addedC.body.page).draftRevision);

    const showsA = (read: Read) => read.status === 200 && read.text.includes(`A-${a}`);
    const first = await readsAfter('publish', showsA);
    const foundRead = first.find(showsA);
    if (foundRead) form.unlisted(foundRead);

    // The page is cached; element B is added and published.
    const cached = await readUntil(
      (read) => read.status === 200 && (!onEdge() || read.cache === 'HIT'),
    );
    expect(cached.status).toBe(200);
    if (onEdge()) expect(cached.cache, `${path}: the answer is the edge's copy`).toBe('HIT');
    const b = hex();
    const addedB = await add(ABOUT, 'for_visitors', { name: `B-${b}` });
    expect(addedB.status, `add B: ${why(addedB)}`).toBe(201);
    await publish(fieldsOf(addedB.body.page).draftRevision);
    const showsAB = (read: Read) =>
      read.status === 200 && read.text.includes(`A-${a}`) && read.text.includes(`B-${b}`);
    await readsAfter('second publish', showsAB);

    // A is hidden: the page changes without a publish.
    const hidden = await call(as, 'POST', `/api/v1/identity/elements/${idA}/shown`, {
      requestId: randomUUID(),
      shown: false,
    });
    expect(hidden.status, `hide A: ${why(hidden)}`).toBe(200);
    expect(hidden.body.publicPage, 'a hide is taken by the edge').toBe('updated');
    const showsB = (read: Read) =>
      read.status === 200 &&
      read.text.includes(`B-${b}`) &&
      !read.text.includes(`A-${a}`) &&
      !read.text.includes(idA);
    await readsAfter('hide', showsB);
    expect(problems, problems.join('; ')).toEqual([]);

    // Never present, in any read of any phase: the for-you element's words and ID.
    for (const read of everyRead.filter((one) => one.status === 200)) {
      expect(read.text, 'a for-you element never reaches the form: its words').not.toContain(
        `C-${c}`,
      );
      expect(read.text, 'a for-you element never reaches the form: its ID').not.toContain(idC);
    }

    // After the hide, the page's MCP answer shows B only, and never A or C.
    const client = new Client({ name: `hrizzup-journey-${engine}`, version: '1.0.0' });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(`${baseURL ?? ''}/api/v1/mcp`), {
        fetch: fetchThrough(visitor),
      }),
    );
    clients.push(client);
    const answer = await client.callTool({
      name: 'identity_pages_get',
      arguments: { username: name },
    });
    expect(answer.isError, JSON.stringify(answer.content)).toBeFalsy();
    const said = JSON.stringify(answer.structuredContent);
    expect(said, 'MCP shows B').toContain(`B-${b}`);
    for (const never of [`A-${a}`, idA, `C-${c}`, idC]) {
      expect(
        said,
        'MCP after the hide shows neither the hidden nor the for-you element',
      ).not.toContain(never);
    }
    expect(
      fieldsOf(answer.structuredContent).noindex,
      'the unlisted account is noindex through MCP',
    ).toBe(true);
  } finally {
    await Promise.all(clients.map((one) => one.close().catch(() => undefined)));
    await Promise.all([visitor.dispose(), as.dispose()]);
  }
}

describeApiOnly('identity machine forms', () => {
  test.skip(
    () => environment() === 'production',
    "Identity doesn't exist on production until launch",
  );
  test.skip(
    () => environment() === 'staging',
    "Staging's firewall lets only browsers write; the checks run this on previews",
  );

  test('a publish and a hide each clear the text version at once, and nothing private reaches it', async ({
    playwright,
    baseURL,
    browserName,
  }, testInfo) => {
    test.setTimeout(180_000);
    await runForm(FORMS[0] as Form, { playwright, baseURL, browserName }, testInfo);
  });

  test('a publish and a hide each clear the API read at once, and nothing private reaches it', async ({
    playwright,
    baseURL,
    browserName,
  }, testInfo) => {
    test.setTimeout(180_000);
    await runForm(FORMS[1] as Form, { playwright, baseURL, browserName }, testInfo);
  });
});
