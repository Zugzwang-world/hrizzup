# P1.4b on its preview: three failures, their causes and their fixes

The expert's design note, 20 December 2026, for the coordinator and the builder, from the Screen check's logs on #232's first preview run. Section E lists the changes to `docs/design/pages.md` and `docs/design/data-model.md` that the builder makes.

The code CI ran is `f9c8251d`. Next.js is 16.4.6. Vercel's Next builder, `@vercel/next` 41.0.1, was downloaded and read but never run.

## 0. The decisions, in brief

- **A (the console's answer to strangers):**
  - Name no parameter in the identity rewrites.
  - Hand the proxy's rewrite target on through one more config rewrite, placed first in `afterFiles`. The console's answer then gets the same `x-nextjs-rewritten-path` as an unknown address's, from the same mechanism.
  - The journey test stays exactly as it is.
- **B (capitals):**
  - Keep the page's own 308.
  - Withdraw pages.md 3.1, rule 9: the proxy fallback. It is unsound on Vercel.
  - T21 reads until `HIT` the way T19 does, instead of expecting `HIT` on a read sent straight after the first.
  - Every read must still be one 308 with exactly one `location`.
- **C (the purge test):**
  - Keep the purge. `dangerouslyDeleteByTag`'s documented status is `REVALIDATED`, so accept `REVALIDATED` or `MISS` for the first new read.
  - Give every identity answer one edge life, equal to `expireTime` (3,600 s). No answer then carries `stale-while-revalidate`, which closes the one documented way a copy is served `STALE`.
  - T19's rule as written cannot be promised on Vercel. Its strictest form that holds on the evidence:
    - the first new read is sent within 1,500 ms of the answer and is a fresh render;
    - from 2,000 ms after the answer, no read shows the old content;
    - every flip-back before then is reported.
  - Off the edge (`next start`), the strict rule stays.

---

## A. The console's answer to strangers differs from an unknown address's

### A.1 Cause (certain)

- **Unknown address.** CI's baseline is `GET /this-page-does-not-exist` on Vercel. It carries `x-nextjs-rewritten-path: /_/no-such/page` and `x-nextjs-rewritten-query: name=this-page-does-not-exist`. The console's answer for strangers carries neither (the Screen check's part 1 log, the part 3 log, both tries). Everything else matched, the body included.
- **Where Vercel adds them.** `@vercel/next`'s `modifyRewrites` (`dist/index.js` 20476–20565) attaches route headers to every relative rewrite in `beforeFiles`, `afterFiles` and `fallback`:
  - the path header (the destination's path) always;
  - the query header whenever the converted destination has a query.
- **Why there is a query.** `replaceSegments` (1192–1266) appends to the destination's query every named source parameter the destination doesn't use, but not an unnamed one (`param !== UN_NAMED_SEGMENT`, line 1255). So `/:name(…)` becomes `/_/no-such/page?name=$name`, hence the query header.
- **Why the console has neither.** The console's strangers are handed over by `proxy.ts` (`NextResponse.rewrite`). Next's middleware adapter (`next/dist/server/web/adapter.js`, the `isRSCRequest` block after the rewrite, about lines 380–392) sets the two headers only for RSC requests. A plain GET and the forged action POST get neither.
- **The routing order on Vercel.** Headers, then redirects, then the proxy (`continue`, `override`), then `beforeFiles`, then `handle: filesystem`, then `afterFiles` (22163–22237). `afterFiles` routes are "checked after the filesystem misses" (Build Output API).
  - `/_/no-such/page` is no file, page or route (`no-such-page.ts`).
  - So a proxy rewrite to it reaches the `afterFiles` rewrites.

### A.2 Decision

1. **Unnamed sources.** These add no query on Vercel. On their own they are not enough: the path header remains.
2. **The hand-over rewrite** `{ source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE }`, placed first in `afterFiles`.
   - The proxy's target then passes through a config rewrite.
   - Vercel gives it the same route header, with the same value, by the same code, that unknown addresses get.
   - Because it is first, each path meets exactly one rewrite: an unknown address meets an identity rewrite, then `/_/no-such/page` has three parts, which no identity rewrite matches.

**Proven in a lab:** a copy of the site's routing, `next start` 16.4.6, unnamed sources plus the hand-over first.

- GET and the forged action POST to `/this-page-does-not-exist` and to a proxy-gated path were identical, apart from `x-middleware-rewrite`.
- RSC GETs both carried exactly `x-nextjs-rewritten-path: /_/no-such/page` and no query header.
- `/hello.txt` and `/icon.svg` answered 200; `/Alice` answered 308; `/ab` answered 404.
- With the hand-over pointed at a test page:
  - a proxy-rewritten request reached it, so a proxy rewrite meets the `afterFiles` rewrites;
  - with the hand-over first, unknown addresses did not reach it, so each path meets one rewrite.

**Proven by a probe:** Next's own matching code, plus the regex Vercel's builder writes from the source, over 27 addresses. Named and unnamed sources matched identically in all three ways (`next start`'s router, the manifest regex, the builder's regex). The keys came out as `[0]` and `[0, 1]`.

### A.3 Rejected alternatives

- **Unnamed sources alone:** they remove only the query header, and the path header still differs.
- **Moving unknown addresses into the proxy:**
  - every probe would run a function;
  - the proxy runs before the filesystem, so it would need a hand-kept list of the site's own files;
  - pages.md 3.4 already rejects it.
- **The proxy sets `x-nextjs-rewritten-path` itself on Vercel:** it copies a Vercel internal by hand, and it never follows the builder if the header changes. This is kept as the fallback only (A.7).
- **The rewrites in `vercel.json` (no Next header):** local `next start` would stop rewriting, so local and Vercel would answer differently, with two sources of truth. A `vercel.json` with rewrites also changes how Vercel matches routes.
- **A catch-all for addresses of three or more parts, so deep unknown addresses get the header too:**
  - it would take segment-prefetch paths (`/<name>.segments/…`) and any future deep dynamic route before the dynamic routes;
  - T6 forbids rewriting three or more parts.
- **Matching depth (the proxy hands deep paths to an address with no rewrite):** it needs the journey's baseline changed per depth. It buys nothing, because `/console` is username-shaped. Against an unclaimed name such as `/consolx`, which gets the identity error shell, it can be told apart whatever the headers say (pages.md 3.3, rule 4).

### A.4 Rules for the builder

1. In `product/web/lib/routing/rewrites.ts`, `identityRewrites()` returns exactly:
   ```ts
   { source: `/(${NOT_A_USERNAME})`, destination: NO_SUCH_PAGE },
   { source: `/(${NOT_A_USERNAME})/([^/]+)`, destination: NO_SUCH_PAGE },
   ```
   - `NOT_A_USERNAME` is unchanged.
   - Its comment says why no parameter is named: Vercel's build appends every named parameter to the destination's query and sends it back as `x-nextjs-rewritten-query`.
2. The same file exports `afterFilesRewrites()`, which returns `[{ source: NO_SUCH_PAGE, destination: NO_SUCH_PAGE }, ...identityRewrites()]`, in that order. Its comment names its one job: the proxy's hand-over gets the route header unknown addresses get.
3. `next.config.ts`'s `rewrites()` returns `{ beforeFiles: [], afterFiles: afterFilesRewrites(), fallback: [] }`.
4. `proxy.ts` is unchanged, and still rewrites to `new URL(NO_SUCH_PAGE, request.url)`. Nothing sets `x-nextjs-rewritten-*` by hand.
5. `e2e/journeys/social-console-pages.spec.ts` is not touched.

### A.5 Edge cases

- **Proxy-gated paths** (`/console`, `/console/social/*`, `/sandbox/*`, `/sign-in-test` on production):
  - each now carries `x-nextjs-rewritten-path: /_/no-such/page` on Vercel, exactly like `/this-page-does-not-exist`;
  - on `next start`, neither carries it (Next's router adds it only for RSC);
  - the development branch's `x-middleware-rewrite` check is unchanged.
- **Unknown addresses of three or more parts** (`/a/b/c`) carry no rewrite header, while deep console paths now do. This is accepted: see A.3, the last item. It goes in the open questions (section G).
- **RSC requests (`RSC: 1`) from strangers:**
  - On every platform, Next's adapter gives a console path `x-nextjs-rewritten-query:` with an empty value, because `_rsc` differs. Unknown addresses don't get it.
  - It can't be closed: the proxy never sees `_rsc`.
  - This is outside the journey test. It is accepted and recorded (section G).
- **A request for `/_/no-such/page` itself, in any letter case:** it gets the hand-over's header, then the prebuilt "Page not found", the same as any unknown address.
- **The forged action POST:** the same chain as GET for both paths. Vercel's server-action routes match only real action IDs.

### A.6 Tests

1. **`rewrites.test.ts`, "the pattern":**
   - The sources equal the two unnamed forms.
   - Every source's path-to-regexp keys are numbers. This proves no parameter is named, so Vercel appends no query.
   - Every destination is exactly `NO_SUCH_PAGE`, with no `?`.
2. **`rewrites.test.ts`, the configuration:**
   - `config.rewrites()` resolves to `{ beforeFiles: [], afterFiles: afterFilesRewrites(), fallback: [] }`.
   - `afterFilesRewrites()[0]` is the hand-over.
   - Through both `routerRewrites` and `manifestRewrites`, the hand-over matches `NO_SUCH_PAGE` and no address in the file's lists.
   - `NO_SUCH_PAGE` joins the list of three-part addresses that the identity rewrites leave alone.
3. **Every existing T6 case still passes, unchanged.** The probe above shows the match sets are identical.
4. **`e2e/journeys/social-console-pages.spec.ts:106`** stays as it is, and passes on the preview.

### A.7 Fallback, only if the next preview's console answer still lacks the header

That outcome would mean Vercel didn't run `afterFiles` after a proxy rewrite. Then, in one change:

- remove the hand-over rewrite;
- in `proxy.ts`, set `x-nextjs-rewritten-path: NO_SUCH_PAGE` on the stranger's rewrite response when `process.env.VERCEL === '1'`, and never elsewhere;
- add a unit test: the header is present on Vercel and absent off it.

Never use both mechanisms together, or Vercel may send the header twice.

---

## B. Capitals: the second read said `MISS`

### B.1 Cause (most likely; only the preview can prove it)

- **What happened.** Both engines, both tries: the first read of a fresh capitalisation said `MISS`, and so did the second, sent straight after it (the part 3 log to `1520`, the Screen check's part 1 log). The one-`location` assertions just before passed on both reads. So Vercel already sends exactly one `location`, even though Next hands it the header twice.
- **What the page sends.** In the lab's minimal mode (as on Vercel), the page's 308 leaves Next with:
  - `Cache-Control: s-maxage=3600` (no `stale-while-revalidate`: life equals `expireTime`);
  - `x-nextjs-prerender: 1` and its tags;
  - the location twice.
- **What Vercel's docs say:**
  - Vercel's ISR counts 308 among a regeneration's valid statuses.
  - "MISS … Vercel stores the result for ISR … so a later request for the same path can be a HIT."
  - A request is served from "local caches in that region", plural.
- **The comparison.** On the same preview, T19's `readUntil` reached `HIT` for both the 404 and the page with reads 500 ms apart. So the copy lands after the answer, or in another of the region's caches. A read sent at once can miss it.

### B.2 Decision

1. Keep `permanentRedirect` in `servePage`. It runs with no read and no tag; `serve.test.ts:107` proves it.
2. Withdraw pages.md 3.1, rule 9, for two reasons:
   - **Its trigger never happened:** every edge read had one `location`.
   - **It is unsound on Vercel:**
     - `@vercel/next` emits the proxy's matcher routes without `caseSensitive` (edge: `dist/index.js` 19448–19470; Node: `getNodeMiddleware`, 19092).
     - Vercel matches a route without regard to case unless that flag is set.
     - So a matcher for "an address holding a capital" would match every page view, and every view would run a function before the cache.
     - The builder sets `caseSensitive` only on its i18n 404 routes.
3. **"The edge keeps it" still matters**, for cost: a capitalised link shared widely would otherwise run a function per visitor. T21 keeps asserting it, but waits for it the way T19 does.

**Rejected alternatives:**

- **The proxy redirects capitals:** it would run on every request (above).
- **A `redirects()` or `vercel.json` rule:** neither can lower-case a path.
- **Dropping the `HIT` check now:** no evidence says Vercel won't keep the 308, and Vercel's docs say it will.

### B.3 Rules for the builder (`e2e/journeys/identity-routes.spec.ts`, the first test)

1. **Reading.** Read the capitalised address with `maxRedirects: 0`, at most 10 times, 500 ms apart (a local `sleep`).
   - On Vercel, stop at the first read that says `HIT`.
   - Off Vercel, read twice, as now.
   - Each read records:
     - its status;
     - its `location` values;
     - `x-vercel-cache`;
     - `x-vercel-id`;
     - `age`.
2. **Every read** is a 308 with at least one `location`, and every value's path is `/roundabout_radio`.
3. **On Vercel:**
   - every read has exactly one `location` value;
   - the first read says `MISS`;
   - every read before the first `HIT` says `MISS`;
   - some read says `HIT`.
   - A failure message lists every read as `n: cache, x-vercel-id, age`.
4. **The browser step** is unchanged.
5. **The doc comment** describes this, and drops the mention of rule 9.

### B.4 Edge cases

- **No `HIT` in 10 reads (about 5 s):**
  - T21 fails and lists the reads. Never loosen it.
  - It would mean Vercel doesn't keep ISR redirects, contradicting its docs.
  - The coordinator records the reads and calls the expert. There is no edge-side alternative to fall back on (B.2), so the choice is a design decision on evidence.
- **A capitalisation already read on this deployment:** the first read is `HIT`, and the test fails. With 13 letters there are 8,191 capitalisations, so this is about 1 in 4,000 per try. It was already the case and is accepted.
- **Two `location` values on a `HIT`:** fails. That is the case the check exists for.

### B.5 Tests

- T21's first test, as in B.3.
- `serve.test.ts`'s existing order test (`'sends capitals to the lower-case address (308) with no read and no tag'`) stands as the proof that the redirect is cheap.

---

## C. T19: the first new read said `REVALIDATED`, then old copies came back `STALE`

### C.1 Cause

- **What happened** (publish phase, both tries, the part 4 log and `1543`):
  - the first read showing the page said `REVALIDATED`;
  - reads sent 799, 1050 and 1300 ms after the answer (retry: 1057, 1308, 1558 ms) showed the old 404, each marked `STALE`.
  - The test stopped there, so the second publish and the hide were never judged.
- **What the purge does on Vercel.** `dangerouslyDeleteByTag` marks the tagged entries deleted. The next request "fetches content from your origin before responding … cache status `REVALIDATED` with the reason Tag-based deletion" (Vercel, Purging the CDN cache; Cache status).
  - So `REVALIDATED` is the documented first answer after our delete.
  - Expecting `MISS` was the test's error.
- **Do the tags reach Vercel's copy?** Yes. `REVALIDATED` proves they did: only a tag deletion produces it.
- **Does Next's own ISR cache also need clearing?** No.
  - On Vercel, Next runs in minimal mode and keeps no page cache of its own. Its data cache is Vercel's.
  - "When you purge by cache tag, Vercel purges all three types of cache: CDN cache, Runtime Cache, and Data Cache." That includes `tagPage`'s `unstable_cache` entry.
  - Adding `revalidateTag` on Vercel would only issue the delete twice. A route handler can't await it or retry it either (pages.md 3.4).
- **Why the old copy came back `STALE`:**
  - `STALE` means "the cache served an existing response that was no longer fresh, then regenerated it in the background".
  - Its documented reasons are:
    - time-based revalidation ("the standard stale-while-revalidate path");
    - tag-based invalidation, which we never call (`git grep`: no `invalidateByTag` or `'max'` on any identity path);
    - a revalidation error.
  - The old 404 was the only answer with a stale window. Its life of 60 against `expireTime` 3,600 makes Next send `s-maxage=60, stale-while-revalidate=3540` (`next/dist/server/lib/cache-control.js:13`; found pages send `s-maxage=3600` with no window).
  - So another of the region's caches still held the 404, not yet deleted there. It served the 404 under that allowance and refreshed it in about 750 ms (three reads).
  - Vercel documents "all caches across all regions update within 300ms". The tail lasted up to 1.56 s after the answer.
  - Vercel doesn't document which internals made a copy under 60 s old count as not fresh. The diagnostics in C.4 (`x-vercel-id`, `age`) will show whether it was another region or another cache in the same region.
- **Why the rule as written can't be promised:**
  - Purges propagate. Vercel promises a window of 300 ms, not an instant.
  - Each region has several caches.
  - Next itself frames a tag's expiry as the point "past which data correctness is more important than being fast".
  - So a read can meet a deleted copy (new content) and the next read an older copy that the delete hasn't reached yet.
  - No platform documentation promises "never the old copy after the first new one". Two runs show it happening.

### C.2 Decision

1. **The purge is unchanged.** It is awaited, retried after 200 and 1,000 ms, and run once more at 5 s in `waitUntil`; it is never `revalidateTag` on Vercel.
2. **One edge life for every identity answer:** found pages, 404s, the 307 and the `bad` addresses.
   - `PAGE_LIFE_SECONDS` (3,600) equals `next.config.ts`'s `expireTime`.
   - No identity answer then carries `stale-while-revalidate`.
   - A copy past its life, or knocked stale, can only be refreshed in the foreground. That closes the one documented `STALE` path our code can reach.
   - **Cost:** if all three purge attempts fail, a 404 or 307 can now stay up to an hour instead of about a minute. That is the same as a page, and the call already answers `within_an_hour`.
   - **Gain:** about 60 times fewer renders for names that are probed repeatedly.
3. **T19's rule** (pages.md section 12, restated):
   - **R1:** the first read showing the new content is sent within 1,500 ms of the answer. On the edge it says `REVALIDATED` or `MISS`: a fresh render, never a kept or background-refreshed copy (`HIT`, `STALE` or a missing header fail).
   - **R2:**
     - On the edge, every read sent 2,000 ms or more after the answer, up to 6,000 ms, shows the new content.
     - Off the edge, every read after the first new one does, as before.
   - **R3:** every read that shows the old content after a new one, and is sent before 2,000 ms, is reported, never dropped. Each goes to the console and to a test annotation with its `sentAt`, `x-vercel-cache`, `x-vercel-id` and `age`.
   - **Why 2,000 ms:** it is the strictest whole-second bound that both observed runs meet (latest old read 1,558 ms).
   - **Tightening:** once the reports show no flip-back over several preview runs (expected after rule 2), a later milestone tightens R2 to the strict form. Tightening is always allowed.
4. **Rejected alternatives:**
   - **Rendering identity pages on every request (strict consistency):** a function per view, against CLAUDE.md's edge layer and the speed design.
   - **`revalidateTag` as well:** a duplicate delete (above).
   - **A pause before the write answers:** it hides the window instead of bounding it, and slows every write.
   - **A shorter second purge:** it does nothing for a copy that is already being served stale.
   - **Keeping the strict rule now:** two runs contradict it and no documentation supports it. It would fail the next run for a reason the code can't change.

### C.3 Rules for the builder: the life

1. **`lib/identity/tags.ts`:**
   - Delete `MISSING_LIFE_SECONDS`.
   - `PAGE_LIFE_SECONDS = 3600` is the only life.
   - `tagPage(tags)` loses its `life` parameter:
     - with no tags, it does nothing;
     - otherwise it runs `await unstable_cache(async () => true, ['identity-page', ...tags], { tags, revalidate: PAGE_LIFE_SECONDS })()`, then `addCacheTag(tags)`.
2. **`lib/identity/model.ts`:**
   - Remove `life` from every model kind.
   - Tags stay as they are: found = name and account; redirect = both names; missing = the name.
3. **`lib/identity/serve.tsx`:**
   - Every `tagPage` call passes tags only.
   - The order is unchanged.
   - `bad` with no name calls `tagPage([])`, which does nothing.
4. **No other file changes for the life.**

### C.4 Rules for the builder: T19 and `judgeReads`

1. **`e2e/support/identity.ts`:**
   - Export `FIRST_NEW_WITHIN_MS = 1500` and `SETTLED_FROM_MS = 2000`.
   - `Read` gains `id: string | undefined` (`x-vercel-id`) and `age: string | undefined`.
   - `judgeReads(reads, isNew, onEdge)` returns `{ problems, firstNewMs, flipBacks }`:
     - **No read is new:** the same problem as now.
     - **The first new read was sent after `FIRST_NEW_WITHIN_MS`:** a problem, as now.
     - **On the edge, its cache is neither `REVALIDATED` nor `MISS`:** a problem, naming the value.
     - **For every later read that isn't new:**
       - off the edge, it is a problem, as now;
       - on the edge with `sentAt >= SETTLED_FROM_MS`, it is a problem: `a read sent N ms after the write showed the old content, 2000 ms or more after it (CACHE, ID, age AGE)`;
       - otherwise it goes into `flipBacks`.
   - The doc comment states R1 to R3.
2. **`identity-pages.spec.ts`:**
   - `readOnce` also returns `x-vercel-id` and `age`.
   - `readsAfter` prints and annotates each flip-back (`label: flip-back at N ms: CACHE, ID, age AGE`).
   - It no longer asserts. It adds its problems, prefixed with the phase's label, to one list for the test.
   - It asserts at once only when no read showed the new content, since the next phase can't start then.
   - After the hide phase, `expect(problems).toEqual([])`, before step 5.
   - The for-you and `noindex` checks on each read stay immediate.
   - The file's doc comment says R1 to R3.
3. **Nothing else in T19 changes:** the reads stay 250 ms apart, the window stays 6,000 ms, and every phase and step 5 stay.

### C.5 Edge cases

| Case | What must happen |
|---|---|
| First new read is `HIT` or `STALE` on the edge | Fails (R1): not a fresh render. |
| Old content at 1,999 ms | Reported. |
| Old content at 2,000 ms | Fails. |
| Old content after the second purge (5 s), or a fresh `REVALIDATED` read there | A fresh read is fine. Old content fails: from 2,000 ms on, R2 applies. |
| A render that began before the commit stores an old copy | The second purge at 5 s clears it, as now. T19 starts no such render: its precondition reads end in `HIT`. |
| `next start` (no edge) | Strict, as before. |
| All three purge attempts fail | The call answers `within_an_hour`. T19 then fails at `'a publish is taken by the edge'`, as now. |

### C.6 Tests

1. **`e2e/support/identity.test.ts`:**
   - `REVALIDATED` and `MISS` pass as the first new read; `HIT`, `STALE` and a missing header fail.
   - Old content at 1,999 ms goes to `flipBacks` and is no problem; at 2,000 ms it is a problem.
   - Off the edge, old content after new is always a problem.
   - The existing "none new" and "after 1,500 ms" cases stay.
2. **`model.test.ts` and `serve.test.ts`:**
   - Tags as now, with no life argument.
   - The test names say "for the edge life", not "for a minute".
3. **A new case, in `tags.test.ts` or `rewrites.test.ts`:**
   - `PAGE_LIFE_SECONDS === config.expireTime`;
   - `getCacheControlHeader({ revalidate: PAGE_LIFE_SECONDS, expire: config.expireTime })` from `next/dist/server/lib/cache-control.js` contains no `stale-while-revalidate`.
4. **T19 on the preview**, as in C.4.

---

## D. What only the next preview run can confirm

1. **A:** the console's answer to strangers carries `x-nextjs-rewritten-path: /_/no-such/page` once and no query header, which means Vercel runs `afterFiles` after a proxy rewrite. Then `social-console-pages.spec.ts:106` passes in both engines. If not, apply A.7.
2. **A:** unknown addresses still get the prebuilt page with the unnamed sources (T21's third test), and the site's own files still answer (T21's second test).
3. **B:** a capitalisation's 308 reaches `HIT` within 10 reads 500 ms apart, with one `location` on every read, in both engines. If it doesn't, see B.4.
4. **C:**
   - R1 holds in all three phases with `REVALIDATED` or `MISS`.
   - R2 holds.
   - R3's reports, with `x-vercel-id` and `age`, show whether flip-backs remain once no answer has a stale window. They also show whether any flip-back comes from another region (the `x-vercel-id` prefix) or from the same one.
   - If none appear, record it in the status file's "Next", so R2 can be tightened.

## E. Changes to the design notes (the builder makes them in the same commit)

1. **`docs/design/pages.md`:**
   - **3.1, rule 5:** replace each `, 60)` with nothing. The text says every answer is tagged for the edge life (3,600 = `expireTime`), so none carries `stale-while-revalidate`.
   - **3.1, rule 9:** replace it with: "One `location` per redirect: on Vercel every read has one; T21 reads a capitalisation until `HIT` (at most 10 reads, 500 ms apart) and asserts one `location` on each." Then a sentence on why the proxy fallback is withdrawn (B.2).
   - **3.3, rule 2:** use the unnamed sources and `afterFilesRewrites()` with the hand-over first, with A.1's reason in one sentence.
   - **3.3, rule 4:** change "60 seconds" to "the edge life".
   - **Section 10:** in T3, drop the lives; in T6, add A.6's new cases; in T19 and T21, as in C.4 and B.3.
   - **Section 12:** replace the T19 rule with R1 to R3.
   - **Section 13:** add one line each for:
     - unnamed sources and the hand-over (A);
     - rule 9 withdrawn (B);
     - one life and `REVALIDATED` (C).
2. **`docs/design/data-model.md`** (earlier design, on `main`):
   - **Line 36:** "…and again about 2 seconds later, so an old copy is never served again" becomes "…so an old copy stops being served everywhere within about 2 seconds (Vercel documents 300 ms; previews measure it, pages.md section 12)".
   - **Line 472 (4.12 table):** "Deleted (never served stale)" becomes "Deleted (gone everywhere within about 2 seconds; never served past its life)".
   - **Line 1316:** "cached at the edge for 60 seconds" becomes "cached for the edge life, like every identity answer".
   - **"Why delete, not invalidate"** stands: an invalidated copy is served once more by design, while a deleted one is served only until the delete reaches that cache.

## F. Found while tracing A (outside the three failures)

- **Problem.** On Vercel, an RSC request (Next's client router: a `<Link>` prefetch or a soft navigation) to a one-part identity page doesn't reach the page.
  - Vercel's RSC route turns `/pim` into `/pim.rsc` before the filesystem (`dist/index.js`, the `has: rsc` route before `handle: filesystem`).
  - `NOT_A_USERNAME` matches `pim.rsc`: the dot fails the username shape.
  - The builder's `.rsc` suffix handling needs `(?:/)?` in the source's regex, which its strict conversion doesn't produce (probe: no `rscsuff` inserted).
  - The same holds for segment prefetches: `/pim.segments/…`.
- **Effect.** pages.md 3.1, rule 8 already keeps identity links plain `<a href>`. So the only effect is that any `<Link>` elsewhere falls back to a full page load and wastes its prefetch.
- **Recommendation:**
  - P1.5's directory keeps plain `<a>`.
  - A later test sends `RSC: 1` to `/pim` on a preview and expects `text/x-component`.
  - If it fails, `NOT_A_USERNAME` also spares a username-shaped part followed by `.rsc`, `.prefetch.rsc` or `.segments`.
- **Not part of this fix.**

## G. Open questions and the founder

> Superseded by [pages-t19.md](pages-t19.md): within about 3 seconds, the founder's decision of 28 December 2026.

1. **"Never served stale" becomes "gone everywhere within about 2 seconds".**
   - When an owner publishes or hides something, the first visitor gets the new page within 1.5 s.
   - For up to about 2 s, a visitor reaching another part of Vercel's edge may still get the old copy once.
   - Vercel's edge promises propagation within 300 ms, not instantly everywhere, and the previews measured up to about 1.6 s.
   - **Recommendation:** accept. Tighten the test when the reports show the window gone.
2. **The console told apart by a stranger's raw headers:**
   - deep console addresses carry a rewrite header that random deep addresses don't;
   - RSC requests carry an empty query header;
   - `/console` differs from an unclaimed name's error page.
   - **Recommendation:** accept. The repository is public, so the console's existence is too. The gate's job, that nothing of its content or data reaches a stranger, holds. The byte-for-byte check against unknown addresses stays.
3. Nothing here needs money, keys, accounts or production.

## H. Sources (retrieved 20 December 2026 unless noted)

- Vercel, Purging the CDN cache. Last updated 15 December 2026. https://vercel.com/docs/caching/cdn-cache/purge
  - invalidate gives `STALE`; delete gives `REVALIDATED`, "Tag-based deletion";
  - a tag purge covers the CDN cache, Runtime Cache and Data Cache;
  - ISR routes get "300ms global purges".
- Vercel, Cache status and reasons. Last updated 24 November 2026. https://vercel.com/docs/caching/cache-status
  - the definitions of `HIT`, `MISS`, `STALE` and `REVALIDATED`;
  - `STALE`'s three reasons;
  - "later requests for the same path in the same region are served as a HIT".
- Vercel, Incremental Static Regeneration. Last updated 16 December 2026. https://vercel.com/docs/incremental-static-regeneration
  - "all caches across all regions update within 300ms";
  - "local caches in that region";
  - the global push pipeline;
  - the list of valid statuses, which includes 308.
- Vercel, Build Output Configuration. Last updated 24 November 2026. https://vercel.com/docs/build-output-api/configuration
  - `caseSensitive`, `check` and `continue`;
  - `filesystem`: "check matches after the filesystem misses".
- Next.js, `revalidateTag`. Last updated 16 November 2026. https://nextjs.org/docs/app/api-reference/functions/revalidateTag
  - `{ expire: 0 }`: "Stale content is never served"; the profile "sets the point past which data correctness is more important than being fast".
- `@vercel/next` 41.0.1, `dist/index.js` (read, never run): `modifyRewrites` 20476–20565; `replaceSegments` 1192–1266; `sourceToRegex` 1060–1074; the route order 21960–22240; the middleware routes 19448–19470 and `getNodeMiddleware` 19092.
- Next.js 16.4.6 (the website's `node_modules`): `server/web/adapter.js` (the headers set only for RSC); `server/lib/cache-control.js:13`; `build/generate-routes-manifest.js` (`rewriteHeaders`).

**Advisor:** not available in this session (no advisor tool); no change.
