import { randomUUID } from 'node:crypto';
import { defaultSettings, findRecord } from '@hrizzup/elements';
import { describeApiOnly, expect, test } from '../support/api-only.ts';
import { describeRead, isNoindex, judgeReads, type Read } from '../support/identity.ts';
import { call, quiet } from '../support/quiet-request.ts';
import { newRunTrader, runKey } from '../support/run.ts';
import { signedOutState } from '../support/states.ts';
import { type Engine, stagingKeys } from '../support/test-accounts.ts';

/**
 * Journey: a page is cleared at once when a write changes what visitors see, and nothing private reaches its HTML (docs/design/pages.md,
 * section 10, T19, and section 12; P1.4b). On every pull request's preview, from the test's own fresh sign-in (section 6.3, as T17's):
 *
 * 1. a business account made and unlisted; `/<name>` read until its 404 is the edge's copy (`x-vercel-cache: HIT`);
 * 2. element A (a visible about card) and element C (a moon, **for you**) added and published: at once the page is 200 and shows A, never
 *    C's text or C's ID, and its HTML holds `<meta name="robots">` with `noindex` (the account is unlisted);
 * 3. the page read until it is the edge's copy; element B added and published: at once A and B;
 * 4. A hidden: at once B, never A's text or A's ID.
 * 5. `/pim`'s HTML holds no robots meta; `/pim/no-such-view` and `/nobody` answer 404 with Next.js's `noindex` meta;
 *    `/this-page-does-not-exist` answers the site's server-built page; a page reaches a browser with `max-age=0` and no `s-maxage`;
 *    and on the edge no identity answer (`/pim`, `/pim/no-such-view`, `/nobody`) carries `stale-while-revalidate`.
 *
 * "At once" is section 12's rules, R1 to R3 (`judgeReads`, support/identity.ts, which has its own tests): reads go through a signed-out
 * request context, one at a time, each sent 250 ms after the one before was sent (or as soon as that one has answered); after a write
 * that answers `updated`, reads may show the old content until the purge reaches the edge, and then:
 *
 * - **R1:** the first read showing the new content must have been sent within 1,500 ms of the write's answer and must say
 *   `x-vercel-cache: REVALIDATED` (what Vercel documents for the first request after a deletion by tag) or `MISS`: a render, not a
 *   kept copy (`HIT`) or one refreshed in the background (`STALE`);
 * - **R2:** on the edge, every read sent 3,000 ms or more after the answer, up to 6,000 ms (past the second purge, at 5 seconds),
 *   shows the new content too (Vercel documents 300 ms for a purge to reach every cache, not an instant; the previews measured up to
 *   about 2.5 s, docs/design/pages-t19.md). Off the edge (this Mac's `next start`) every read after the first new one does, the strict rule;
 * - **R3:** every read that shows the old content after a new one, and was sent before 3,000 ms, is reported (the console and a test
 *   annotation: when it was sent, `x-vercel-cache`, `x-vercel-id`, `age`), never dropped. The reports show whether any flip-back is
 *   left, and whether it comes from another region or the same one, so a later milestone can tighten R2.
 *
 * The three phases (publish, second publish, hide) are all read and judged, and the problems of all three are asserted once, after the
 * hide, so one preview run reports every phase; a phase in which no read showed the new content is asserted at once, since the next
 * phase can't start. Each first new read's delay is printed. No identity answer carries `stale-while-revalidate`: every one has the
 * one edge life, 3,600 s (`tags.ts`), and the page's headers are asserted on the edge (step 5). Where there is no edge the rules'
 * edge parts, the cache word and the cache headers, are skipped.
 *
 * Every name is the run's own (`run_…`, never a page file's), every account kept, as every run account is. Only calls and
 * reads over HTTP, so it is `@api-only` and runs once, in Chromium; it is skipped on production, where identity doesn't exist until
 * launch, and on staging, whose firewall lets only browsers write (as T17 is). A key, a session or a cookie is never printed.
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

/** An element's settings: the record's own defaults, with some slots set so the copy can be found in the page. */
function settingsOf(key: string, slots: Record<string, unknown>) {
  const record = findRecord(key, 1);
  if (!record) throw new Error(`${key} is not in the library`);
  const defaults = defaultSettings(record) as { tokens: object; slots: Record<string, unknown> };
  return { ...defaults, slots: { ...defaults.slots, ...slots } };
}

/** `run_` + the 8 hex characters that end this run's key + 4 random ones: 16 characters, username-shaped. */
const runName = () => `run_${runKey().slice(-8)}${randomUUID().replaceAll('-', '').slice(0, 4)}`;
const hex = () => randomUUID().replaceAll('-', '').slice(0, 8);

describeApiOnly('identity pages', () => {
  test.skip(
    () => environment() === 'production',
    "Identity doesn't exist on production until launch",
  );
  test.skip(
    () => environment() === 'staging',
    "Staging's firewall lets only browsers write; the checks run this on previews",
  );

  test('a publish and a hide each clear the page at once, and nothing private reaches its HTML', async ({
    playwright,
    baseURL,
    browserName,
  }, testInfo) => {
    test.setTimeout(180_000);
    const keys = stagingKeys();
    if (!keys) throw new Error("Staging's Supabase keys are missing, so no account can sign in");
    const engine = browserName as Engine;
    const { as } = await newRunTrader(keys, playwright, baseURL, engine, 'id-pages');
    const visitor = await playwright.request.newContext({
      ...(baseURL ? { baseURL } : {}),
      storageState: signedOutState(engine),
    });
    try {
      const name = runName();

      /** One read of `path` as a visitor: no browser cache, no session, nothing but the bypass cookie of a protected preview. */
      const readOnce = async (path: string) => {
        const answer = await quiet(visitor).get(path, { maxRedirects: 0 });
        return {
          status: answer.status(),
          headers: answer.headers(),
          cache: answer.headers()['x-vercel-cache'],
          id: answer.headers()['x-vercel-id'],
          age: answer.headers().age,
          text: await answer.text(),
        };
      };

      /** Reads `path` until `done` holds (at most 10 reads, 500 ms apart): how a test gets a copy into the edge. */
      const readUntil = async (
        path: string,
        done: (r: Awaited<ReturnType<typeof readOnce>>) => boolean,
      ) => {
        let last = await readOnce(path);
        for (let i = 1; i < 10 && !done(last); i++) {
          await sleep(500);
          last = await readOnce(path);
        }
        return last;
      };

      /** The problems of every phase, so a run reports all three; asserted once, after the last. */
      const problems: string[] = [];

      /**
       * Section 12's rules R1 to R3, after `write` answered: reads from that moment one at a time, each sent 250 ms after the one
       * before was sent (or as soon as that one has answered), until 6,000 ms after the answer, judged by `judgeReads`. It prints and
       * annotates each flip-back, adds the phase's problems to `problems` and asserts only when no read showed the new content.
       */
      const readsAfter = async (label: string, path: string, isNew: (r: Read) => boolean) => {
        const answered = Date.now();
        const reads: Read[] = [];
        let next = answered;
        while (Date.now() - answered <= WINDOW_MS) {
          const wait = next - Date.now();
          if (wait > 0) await sleep(wait);
          const sentAt = Date.now() - answered;
          next = Date.now() + POLL_MS;
          const got = await readOnce(path);
          reads.push({
            sentAt,
            status: got.status,
            cache: got.cache,
            id: got.id,
            age: got.age,
            text: got.text,
          });
        }
        const judged = judgeReads(reads, isNew, onEdge());
        console.log(
          `${label}: the first read showing the change was sent ${judged.firstNewMs} ms after the write answered (${reads.length} reads)`,
        );
        testInfo.annotations.push({
          type: label,
          description: `first new read sent ${judged.firstNewMs} ms after the answer`,
        });
        for (const flip of judged.flipBacks) {
          const report = `flip-back at ${flip.sentAt} ms: ${describeRead(flip)}`;
          console.log(`${label}: ${report}`);
          testInfo.annotations.push({ type: label, description: report });
        }
        const found = judged.problems.map((problem) => `${label}: ${problem}`);
        // Printed as found, so a later step that fails first doesn't hide them.
        for (const line of found) console.log(`PROBLEM ${line}`);
        // With no new read there is nothing for the next phase to start from.
        if (judged.firstNewMs === null) expect(found, found.join('; ')).toEqual([]);
        problems.push(...found);
        return reads;
      };

      // 1. A business account, made unlisted before anything else: it never enters a list, and its page is `noindex`.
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

      // The page isn't published yet, so it is "not found" for everyone, and the edge keeps that answer.
      const missing = await readUntil(
        `/${name}`,
        (r) => r.status === 404 && (!onEdge() || r.cache === 'HIT'),
      );
      expect(missing.status, `/${name} before any publish`).toBe(404);
      if (onEdge()) expect(missing.cache, `/${name}: the 404 is the edge's copy`).toBe('HIT');

      // 2. Element A (visible) and element C (for you), then publish.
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

      const showsA = (r: Read) => r.status === 200 && r.text.includes(`A-${a}`);
      const first = await readsAfter('publish', `/${name}`, showsA);
      for (const read of first.filter(showsA)) {
        expect(read.text, 'a for-you element never reaches the page: its text').not.toContain(
          `C-${c}`,
        );
        expect(read.text, 'a for-you element never reaches the page: its ID').not.toContain(idC);
        expect(isNoindex(read.text), 'an unlisted account is noindex, in the HTML').toBe(true);
      }

      // 3. The page is cached; element B is added and published.
      const cached = await readUntil(
        `/${name}`,
        (r) => r.status === 200 && (!onEdge() || r.cache === 'HIT'),
      );
      expect(cached.status).toBe(200);
      if (onEdge()) expect(cached.cache, `/${name}: the page is the edge's copy`).toBe('HIT');
      const b = hex();
      const addedB = await add(ABOUT, 'for_visitors', { name: `B-${b}` });
      expect(addedB.status, `add B: ${why(addedB)}`).toBe(201);
      await publish(fieldsOf(addedB.body.page).draftRevision);
      const showsAB = (r: Read) =>
        r.status === 200 && r.text.includes(`A-${a}`) && r.text.includes(`B-${b}`);
      await readsAfter('second publish', `/${name}`, showsAB);

      // 4. A is hidden: the page changes without a publish.
      const hidden = await call(as, 'POST', `/api/v1/identity/elements/${idA}/shown`, {
        requestId: randomUUID(),
        shown: false,
      });
      expect(hidden.status, `hide A: ${why(hidden)}`).toBe(200);
      expect(hidden.body.publicPage, 'a hide is taken by the edge').toBe('updated');
      const showsB = (r: Read) =>
        r.status === 200 &&
        r.text.includes(`B-${b}`) &&
        !r.text.includes(`A-${a}`) &&
        !r.text.includes(idA);
      await readsAfter('hide', `/${name}`, showsB);
      expect(problems, problems.join('; ')).toEqual([]);

      // 5. What the rest of the pages' HTML and headers say.
      const pim = await readOnce('/pim');
      expect(pim.status, '/pim').toBe(200);
      expect(isNoindex(pim.text), "/pim's HTML holds no noindex: it is listed and claimed").toBe(
        false,
      );
      expect(pim.text, '/pim has a heading of its own').toContain('Pim Okonkwo-Reyes');
      if (onEdge()) {
        // Vercel tells a browser to ask again every time, and keeps the copy for itself.
        expect(pim.headers['cache-control'], '/pim, as a browser sees it').toContain('max-age=0');
        expect(pim.headers['cache-control'], '/pim, as a browser sees it').not.toContain(
          's-maxage',
        );
      }
      const answers = [{ path: '/pim', headers: pim.headers }];
      for (const path of ['/pim/no-such-view', '/nobody']) {
        const gone = await readOnce(path);
        expect(gone.status, path).toBe(404);
        expect(isNoindex(gone.text), `${path}: Next.js's own noindex`).toBe(true);
        answers.push({ path, headers: gone.headers });
      }
      if (onEdge()) {
        // One edge life for every identity answer (`tags.ts`), so none carries `stale-while-revalidate` and none can be served
        // `STALE`. Vercel keeps `s-maxage` for itself and rewrites the `Cache-Control` a browser sees for an ISR page, so on
        // Vercel this check can never fail: it stays as a tripwire, should Vercel ever pass the header on as Next sends it.
        // The proof that no answer is built with a window is `lib/identity/tags.test.ts`, against Next's own
        // `getCacheControlHeader`; the evidence on the edge is the purge test's flip-back reports (R3, pages-preview.md C.2),
        // which should show no `STALE` read.
        for (const { path, headers } of answers) {
          for (const [key, value] of Object.entries(headers)) {
            if (!/cache-control|surrogate-control/i.test(key)) continue;
            expect(value, `${path}: ${key} carries no stale-while-revalidate`).not.toContain(
              'stale-while-revalidate',
            );
          }
        }
      }
      const stray = await readOnce('/this-page-does-not-exist');
      expect(stray.status).toBe(404);
      expect(stray.text, "the site's own page, built on the server").toContain('Page not found');
      expect(stray.text).not.toContain('__next_error__');
    } finally {
      await visitor.dispose();
    }
  });
});
