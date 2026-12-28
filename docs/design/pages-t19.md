# T19 on #233: why old copies come back `STALE` for up to about 2 seconds after a purge, and what to do

The expert's note, 20 December 2026, for the coordinator, written while P1.5's builder works in `/home/user/hrizzup-p15`. Suggested home: `docs/design/pages-t19.md`. It reads the Screen check logs of:

- #233 (P1.5, `3fa3397a`, run 50614354741): job 156177641520 (T19), job 156177641658 (T44, the text version) and job 156177641523 (T44, the API read);
- #232 (P1.4b's last run, `05d5cfa4`, run 50606332283, job 156152450879);
- P1.4b's first preview (`f9c8251d`, run 50589706901, job 156100729578).

The stack is Next.js 16.4.6 and `@vercel/functions` 3.11.0. **Nothing here changes a rule.** Section 6 is the founder's decision; Set A (section 8) only records more.

## 0. In brief

- **P1.5 didn't cause it.** Every ISR phase on record has the same burst of old reads, #232's included (latest old read 1,958 ms). P1.5 doesn't touch the purge, the tags, `expireTime`, T19 or `judgeReads`.
- **The cause is inside Vercel.** For 1 to 2 seconds after `dangerouslyDeleteByTag` resolves, one of the caches serving `iad1` still holds the copy stored before the write. It serves that copy as `HIT` until it learns a newer version exists, then as `STALE` while it refreshes in the background (2 or 3 reads, 0.5 to 0.75 s). Only ISR answers do this: P1.5's header-cached API read, purged by the same call with the same tags, showed no `STALE` read at all.
- **No change to our code can fix it.** Our purge is already the hardest Vercel offers: a delete with deadline 0, awaited, sent right after the commit. Vercel gives no way to wait for the purge to spread or to see whether it has, and the function runs in `bom1`, so it can't see `iad1`'s caches. Every product option weighed in section 4 either doesn't work, hides the window, or is a redesign of its own.
- **The 2,000 ms bound has no basis in Vercel's documentation.** Vercel documents 300 ms. The bound was fitted to two samples with no margin, on the expectation that the bursts would stop, and they didn't. Across 14 ISR phases it fails about one phase in 15: roughly one T19 run in five, and one #233 run in three once T44 is counted. Under the rule that a test passing only on its retry fails its check, that blocks merges for a reason our code can't change. Section 3 gives the reasons, none of which is "it fails".
- **Recommendation for the founder:** R2 starts at 3,000 ms instead of 2,000, and everything else stays. The promise becomes "gone everywhere within about 3 seconds".
- **Where it goes:** its own pull request on `main`, not #233. #233 may merge on any run where every check passes first time; nobody re-runs a check or pushes only to try again.

## 1. What the runs show

Reads are sent one at a time, 250 ms apart (or as soon as the previous one answers if it took longer), and timed from the write's answer. "Old" means a read that showed the content from before the write.

| Run | Route | Phase | First new read | Old reads after it: ms (`x-vercel-cache`, age in s) | Last old |
|---|---|---|---|---|---|
| P1.4b first preview, try 1 (the 404 still had a 60 s life) | page | publish | 250 | 799, 1050, 1300 (STALE) | 1300 |
| same, retry | page | publish | 752 | 1057, 1308, 1558 (STALE) | 1558 |
| #232 | page | publish | 501 | 1279, 1529, 1779 (STALE, 3) | 1779 |
| #232 | page | second publish | 250 | 1173, 1423, 1673 (STALE, 3) | 1673 |
| #232 | page | hide | 501 | 1458, 1708, 1958 (STALE, 1/1/2) | 1958 |
| #233 try 1 | page | publish | 501 | 1578, 1829, 2079 (STALE, 4) | **2079** |
| #233 try 1 | page | second publish | 250 | 973, 1226, 1479 (STALE, 2/3/3) | 1479 |
| #233 try 1 | page | hide | 251 | 1196, 1446, 1696 (STALE, 1/1/2) | 1696 |
| #233 retry | page | publish | 750 | 1258 (**HIT**, 2), 1507, 1759 (STALE, 3) | 1759 |
| #233 retry | page | second publish | 0 | 785, 1036, 1286 (STALE, 1/2/2) | 1286 |
| #233 retry | page | hide | 501 | 780, 1030, 1280 (STALE, 1) | 1280 |
| #233, T44 | text version (ISR route handler) | publish | 500 | 750, 1000, 1250 (STALE, 2/3/3) | 1250 |
| #233, T44 | text version | second publish | 250 | 500, 751, 1002 (STALE, 2) | 1002 |
| #233, T44 | text version | hide | 252 | 727, 978, 1228 (STALE, 1) | 1228 |
| #233, T44 | API read (header cache, not ISR) | publish | 0 | none | none |
| #233, T44 | API read | second publish | 501 | none | none |
| #233, T44 | API read | hide | 502 | 1003 (HIT, 1) | 1003 |

**What the table shows:**

- **All 14 ISR phases have a burst** of 2 or 3 old reads in a row: 13 all `STALE`, one `HIT` then `STALE`.
- **ISR's last old read** comes 1,002 to 2,079 ms after the write answered: mean 1,523 ms, standard deviation 313 ms. One of the 14 is at or past 2,000 ms.
- **The three header-cache phases** have no `STALE` read; their one old read is a `HIT` at 1,003 ms.
- **`x-vercel-id` can't say which cache answered.** All 41 values logged (`HIT`s included) read `iad1::bom1::…`: the point of presence and the function's region. Nothing narrower.

## 2. The cause, with the evidence

### 2.1 The old copy is the last one stored before the write

A read's `age` (whole seconds) dates the copy it served: the copy was stored between `sentAt - age - 1 s` and `sentAt - age`. Combining the reads of each burst:

- **The first publish:** stored 1.5 to 2.9 s before the publish answered. That is the 404 from the test's own first reads.
- **The second publish and the hide:** stored 0.04 to 2.3 s before the write answered, late in the previous phase (after that phase's 5-second second purge).

Neither kind can be a copy made after the write:

- **Not a render after the commit:** it would show the new content.
- **Not a render that read the database before the commit:** T19 sends one read at a time and its setup ends in a `HIT`, so no render is in flight when the write lands. Such a copy would also be about 0 s old when first seen.

**What the age says:** the old copy is the deleted copy itself, still held by a cache the delete hadn't cleared.

### 2.2 A cache in `iad1` still held it, fresh, 1.26 s after the purge resolved

In #233's retry (publish phase), the same copy answered three times:

- **at 1,258 ms:** `HIT`, age 2;
- **at 1,507 ms:** `STALE`, age 3;
- **at 1,759 ms:** `STALE`, age 3.

The age windows overlap, so it is one copy. 1.26 s after `dangerouslyDeleteByTag` had resolved, a cache serving `iad1` still treated the pre-write 404 as fresh. Vercel documents that "all caches across all regions update within 300ms".

Even the first cache to clear usually lags: in 13 of the 14 ISR phases, the read sent as the call answered still showed the old content. The first new read came 0 to 752 ms after the answer. So the call resolves when Vercel accepts the delete, not when the caches have applied it.

### 2.3 `STALE` is Vercel's own background refresh, not anything we set or send

Vercel documents three reasons for `STALE`. None fits:

- **Time-based:** impossible here. The copies are 1 to 4 s old, against a life of 3,600 s with no stale window (`tags.test.ts`, against Next's own `getCacheControlHeader`).
- **Tag invalidation:** we never invalidate. Nothing on any identity path calls `invalidateByTag`, `refreshEdge` or `revalidateTag(…, 'max')`.
- **A failed refresh:** that keeps a copy `STALE` with a 30-second retry. These bursts end within 0.75 s.

Our delete's deadline is 0: `@vercel/functions` 3.11.0's own types say "If none is provided, the default is 0 and the content will be deleted immediately".

**What fits is ISR's own propagation.** Vercel's ISR page says that after a render, "Vercel updates all representations of the path together … and propagates new content to all CDN regions through a global push pipeline". A cache that still holds the old copy and is told a newer one exists refreshes it in the background, and serves the old one `STALE` meanwhile. The timing matches:

- **Start:** each burst begins 250 to 1,077 ms after the first new read, which is the render.
- **Length:** each burst lasts 2 or 3 reads (0.5 to 0.75 s), about one round trip from `iad1` to `bom1` plus a render. After that, the cache answers with the new copy.

This is the most likely reading. Vercel doesn't document how a deletion and that refresh interact. Another reading also fits: the late cache receives our delete as a "stale" mark rather than a deletion. Both happen inside Vercel, and both lead to the same decision. Set A's late probe (rule A3) tells whether that cache ever applies the delete when nobody reads it.

### 2.4 Only ISR does it

- **The API read:** P1.5 caches it with `Vercel-CDN-Cache-Control` and `Vercel-Cache-Tag`, and purges it with the same `purgePublicPages` call and the same tags. It showed no `STALE` read in any phase, and one old `HIT` at 1,003 ms.
- **The text version:** an ISR route handler. It showed a burst in every phase, exactly like the page.

P1.5's own design expected the opposite (identity-machine.md 7.7: "Vercel documents 300 ms global purges only for ISR").

### 2.5 Not our second purge

- **Our own second purge** fires 5,000 ms after the first (T5), after every burst.
- **Only the first publish** has another write's purge inside its window: the `create` and `update` calls' second purges, about 1.2 to 2.4 s after the publish answers.
- **The second publish and the hide** have none (adding an element purges nothing: `identity.add_element` answers `_no_purge()`), and their bursts look the same.

### 2.6 Not the 404's old 60-second life

pages-preview.md C.1 blamed that window and removed it. Every ISR phase since (all 12) still has the burst, unchanged. The one-life rule stays, on its own merits.

### 2.7 Not P1.5

- **The same bursts are on #232**, which is `main` before P1.5.
- **P1.5 changes none of the code involved:** `purge.ts`, `tags.ts`, `next.config.ts`, T19, `e2e/support/identity.ts`.
- **T19's run account has only its page's copies:** nothing reads its `.md` text or its API read.
- **More tagged copies don't slow the purge:** Vercel counts purge calls, not tags or copies, and a burst is about one address.
- **P1.5's heavier page** (the JSON-LD script) left the bursts the same length.

**What P1.5 does change is exposure:** T44's text version is judged by the same 2,000 ms bound on an ISR route, so #233 runs six ISR phases where `main` runs three.

## 3. Does anything support the 2,000 ms bound?

**No.**

- **Vercel's own figure is 300 ms:** "300ms global purges" and "all caches across all regions update within 300ms". Vercel presents it as a feature, never a guarantee, and its stale-while-revalidate guide calls cache times "best-effort and not guaranteed". Every preview phase exceeds it.
- **2,000 ms comes from pages-preview.md C.2:** "the strictest whole-second bound that both observed runs meet (latest old read 1,558 ms)".

The bound is wrong for these reasons, none of which is "it fails":

1. **It measures Vercel's propagation, which no code of ours can change** (section 4).
2. **It was fitted to two samples, at the edge of their range, with no margin.** Across 14 phases, 2,000 ms is only 1.5 standard deviations above the mean, so it fails about one phase in 15 as a matter of spread, not regression.
3. **It contradicts R1, given how the burst works.** R1 lets the first new read come as late as 1,500 ms; the burst starts up to 1,077 ms after it and its last read comes up to 500 ms later. R1 at its own limit therefore allows old reads until about 3.1 s.
4. **Its premise was refuted.** C.2 expected the one-life change to end the bursts ("Tightening … expected after rule 2"), and T19's step 5 comment says R3's reports "should show no `STALE` read". All 12 ISR phases since show `STALE`.

Meanwhile, every regression R2 exists to catch still fails at 3,000 ms:

- a purge that isn't sent or isn't awaited;
- missing tags;
- a stale window brought back;
- a broken second purge.

Each leaves the old content past the 6,000 ms window, or fails R1, so a later start to R2 catches them just as well.

## 4. Product changes weighed

| Option | Makes every read from 2 s fresh? | Speed cost | Verdict |
|---|---|---|---|
| `invalidateByTag` instead | No. The first read is `STALE` by design, so R1 fails | none | rejected |
| `revalidationDeadlineSeconds` above 0 | No. It serves `STALE` on purpose | none | rejected |
| Add `revalidateTag(tag)` or `updateTag` | No. Vercel lists both as the same delete, and a route handler can't await them | none | rejected |
| A third delete about 1 s in | Unproven, with no mechanism behind it. The late cache hadn't applied the first delete 1.26 s in, and a later delete takes the same path. | one more purge call per write | rejected (an experiment at most) |
| Purge before the commit | No, and worse: a render between purge and commit stores the old page again until the 5 s purge | none | rejected |
| Wait for the purge to spread | Impossible. No Vercel call reports it, and a function in `bom1` can't see `iad1`'s caches | n/a | rejected |
| A fixed pause before the write answers | It moves the clock, not the window: the test stops seeing the window rather than the window shrinking. The tail is unknown | +1.5 s or more on every visible write | rejected (C.2 already) |
| The write function requests its own page, to warm it | No. The late cache keeps its old copy until a read lands on it, and T19's own reads already trigger the first render within 0.75 s. A pushed copy could also make the first read a `HIT`, failing R1 | one render per write, plus a protection-bypass secret in the app on previews | rejected |
| Shorter life or `expireTime` | No. The copies are 1 to 4 s old, so time plays no part | more renders | rejected |
| Pages cached by headers instead of ISR | Possibly: the API read showed no burst, in one run | App Router pages can't set per-response headers. It gives up request collapsing and durable storage, and Vercel warns against it for pages it can cache | a milestone of its own, only if the founder wants to keep 2 s |

## 5. The decision

1. **No product change.** `purgePublicPages`, the tags, the one life and the 5-second second purge stay exactly as they are.
2. **T19 and T44 keep R1 to R3 as they are** until the founder decides R2's start (section 6). Nothing is loosened here.
3. **Set A (section 8) records every read and adds a late probe.** It changes no rule.
4. **Set B (section 8) is written ready** for the founder's "yes" and applied only then.

## 6. For the founder: an open question, with a recommendation

> **Decided on 28 December 2026: 3 seconds.** Set B (section 8) is applied.

**When an owner publishes or hides something, the first visitor gets the new page within about 1.5 seconds. For up to about 2 seconds, a visitor who reaches another of Vercel's copies in the same city can still get the old page once.**

- **Vercel says its caches update within 0.3 seconds.** On every test run so far, one of them took up to 2.1 seconds and showed the old page while it refreshed.
- **Our code can't make Vercel faster.** The clearing is already the strongest Vercel offers.
- **The test's 2-second line was set from only two measurements.** It fails about one run in five through no fault of the change being tested, and under the house rules that blocks the merge.

**Recommendation:** move the line to **3 seconds**, so a publish is "gone everywhere within about 3 seconds". Why 3 seconds:

- it is the strictest whole second with a wide margin: 4.7 standard deviations above the mean of 14 measured phases, and 0.9 s above the worst one;
- everything else in the test stays;
- every real fault (clearing that fails, a page that isn't tagged) still fails the test.

**The alternative** is to keep 2 seconds and move the pages off Vercel's page cache onto the simpler cache the API uses. That is a milestone of its own, against Vercel's advice, with an uncertain result.

**Optional, low effort:** report to Vercel (support or feedback) that a tag deletion leaves an ISR copy in `iad1` served as `HIT` 1.26 s and as `STALE` up to 2.08 s after `dangerouslyDeleteByTag` resolves. Example request IDs: `iad1::bom1::wdc8k-1797763281159-a8e10b5d7811` (`HIT`) and `iad1::bom1::lnmrh-1797763253523-bd9c66f9f0cb` (`STALE`). The coordinator can draft the text.

## 7. Rejected alternatives

- **Change the purge's call, order or options:** none reaches a cache the delete hasn't reached (section 4).
- **A pause before the write answers:** it hides the window from the test instead of shrinking it, and costs every write.
- **Warming the page from the write function:** it doesn't change when the late cache is read, and it risks R1.
- **Leaving ISR for header caching now:** a redesign that can't set headers on a page, gives up stampede protection, and rests on one run's evidence.
- **Keeping 2,000 ms and re-running on failure:** re-runs are only for outages, and this is not an outage.
- **Pushing commits until a run passes:** the same thing under another name.
- **Measuring R2 from the first new read instead of from the answer:** the observed gap reaches 1,578 ms, so it is no safer, and it is just as much a change of rule.

## 8. Rules for the builder

### Set A: now. It records more and changes no rule, bound or wait.

**A1. `product/web/e2e/support/identity.ts`**

1. `Read` gains an optional `tookMs?: number`: how long the read took, when the test timed it. It is optional so T44 in #233 still compiles after a rebase.
2. Add `export function readLine(read: Read, isNew: boolean): string`, giving `` `${read.sentAt} ms: ${isNew ? 'new' : 'old'}, ${read.status}, ${describeRead(read)}, took ${read.tookMs ?? '?'} ms` ``.
3. Add `export function lastOldAfterNew(reads: readonly Read[], isNew: (read: Read) => boolean): number | null`. It returns the `sentAt` of the last read after the first new one that isn't new, and `null` when no read is new or none after the first new one is old. Old reads before the first new one never count.
4. Export `LATE_PROBE_AFTER_MS = 8000` and `LATE_PROBE_READS = 16`.
5. Add a doc comment for the probe, as R4: report-only. It never makes a problem. It shows whether a cache nobody reads keeps the old copy past both purges.

**A2. `identity-pages.spec.ts`, inside `readsAfter`**

1. Time each `readOnce` (`Date.now()` before and after) and keep the result as the read's `tookMs`.
2. After `judgeReads`, print every read of the phase to the console as `${label}: read ${readLine(read, isNew(read))}`. Console only: annotations stay for flip-backs.
3. Print and annotate one summary: `${label}: last old read after the first new one: N ms`, or `none`.
4. Judging, the flip-back reports, `problems` and every assertion stay as they are.

**A3. `identity-pages.spec.ts`, the late probe**

Placed after the hide's `readsAfter` and before `expect(problems, …).toEqual([])`, and run only when `onEdge()`.

1. Show A again: `POST /api/v1/identity/elements/${idA}/shown` with a new `requestId` and `shown: true`. Expect 200. If `publicPage` isn't `updated`, print `late probe: skipped, the write answered <value>` and go on.
2. Wait `LATE_PROBE_AFTER_MS`, with no read of `/${name}` in between. That is past the second purge at 5,000 ms.
3. Send `LATE_PROBE_READS` reads, paced and timed exactly as in `readsAfter`, with `sentAt` counted from the write's answer. A read is new when it is a 200 holding `A-${a}` and `B-${b}`.
4. Print every read with `readLine` under the label `late probe`.
5. Print and annotate `late probe: K of N reads, sent 8000 ms or more after the write, showed the old content`, and annotate each old read's line.
6. It never adds to `problems` and never asserts on what it reads.

**A4. Records** (facts only; the promise's wording waits for Set B)

- **`pages-preview.md` C.1:** a closing line: "Corrected by pages-t19.md (20 December 2026): the bursts are unchanged in every phase since the one-life change, so the 404's stale window wasn't their cause. The one life stays on its own merits."
- **`pages.md` 3.2 rule 8 and section 12:** "the previews measured up to about 1.6 seconds" becomes "the previews measured up to 2.08 s over 14 phases (pages-t19.md)".
- **`pages.md` section 12, step 8:** "R3's flip-back reports … should show no `STALE` read" becomes "show a `STALE` burst in every phase, from Vercel's own refresh (pages-t19.md)".
- **T19's doc comments** (spec lines 30 to 35 and 291 to 296): the same two corrections.
- **`docs/status/product.md`:** the open question on "about 2 seconds" (line 37) points to this note and says R2's start waits for the founder.

### Set B: only after the founder says yes.

1. **`e2e/support/identity.ts`:** `SETTLED_FROM_MS = 3000`. The R2 and R3 doc comment says 3,000 ms and cites pages-t19.md.
2. **`e2e/support/identity.test.ts`:**
   - the numbers case reads "1,500 ms … 3,000 ms" and `expect(SETTLED_FROM_MS).toBe(3000)`;
   - R2's case: old content at 2,999 ms is a flip-back, and at 3,000 ms a problem whose message contains `3000 ms after the write` and `3000 ms or more after it`;
   - R3's case: its 1,999 ms read becomes 2,999 ms;
   - every other case stays as it is.
3. **T19's and T44's doc comments:** 3,000 ms.
4. **Docs:**
   - `pages.md` section 12 R2 and R3, and 3.2 rule 8;
   - `data-model.md` line 36 and the 4.12 table (line 472): "within about 3 seconds";
   - `pages-preview.md` G.1: marked superseded;
   - the status file and the Product brief's open question: settled, with the founder's date.
5. **Unchanged:**
   - R1 (1,500 ms, `REVALIDATED` or `MISS`);
   - the 250 ms pacing and the 6,000 ms window, so R2 still covers the second purge at 5,000 ms;
   - `SECOND_PURGE_MS` and T5's bound;
   - the strict rule off the edge;
   - R3's reports.

## 9. Edge cases

| Case | What must happen |
|---|---|
| A burst whose last old read is 2,000 to 2,999 ms | Today: R2 fails. After Set B: reported (R3) and passes |
| Old content at 3,000 ms or later (after Set B) | Fails (R2) |
| An old `HIT` after the first new read (the late cache before it learns) | Same as a `STALE` one: reported before the bound, a problem from it |
| Old content after the 5 s second purge | Fails (R2). It would mean a cache that applied neither delete, which is a finding for the founder |
| The first new read is a `HIT` (a pushed copy) | Fails R1, as now |
| No read ever shows the new content | Fails at once, as now |
| The late probe finds old content 8 s or more after the write | Reported only. The session records it in the pull request and the status file, and it goes to the founder: the promise would then be "served once more by each cache Vercel hasn't reached", not "gone within 3 s" |
| The probe's write answers `within_an_hour` | The probe is skipped with a line, and the test goes on |
| `next start` (no edge) | Strict, as now. The probe is skipped |
| The publish phase overlaps the `create` and `update` second purges (about 1.2 to 2.4 s) | Left as is: real life overlaps writes, and they don't cause the bursts (2.5) |

## 10. The tests that must exist

1. **`e2e/support/identity.test.ts` (Set A):**
   - `readLine` prints `sentAt`, old or new, the status, the cache word, the ID, the age and `took`, with `?` when untimed;
   - `lastOldAfterNew` gives `null` when no read is new and `null` when no old read follows the first new one;
   - otherwise it gives the last such read's `sentAt`, ignoring old reads before the first new one;
   - `LATE_PROBE_AFTER_MS` is 8,000 and more than the 6,000 ms window.
2. **`e2e/support/identity.test.ts` (Set B):** B2's cases, which prove the bound moves and can still fail.
3. **No product test changes:** the product doesn't change. T5 (`purge.test.ts`) and `tags.test.ts` stand as they are.

## 11. How the preview proves it

1. **Set A's first run.** Each phase's read log should show:
   - old reads before the first new one;
   - the first new read `REVALIDATED`, with a longer `took` (a render);
   - the burst: old, `STALE` (or `HIT` then `STALE`), a short `took`, and the age of the pre-write copy;
   - then new `HIT`s.

   T44's API read shows no burst, and the probe's count says whether an unread cache keeps the old copy.
2. **After Set B:**
   - T19 and T44 pass on their first try, and R3 keeps reporting the bursts;
   - each run's per-phase "last old read" lines go into the pull request's description;
   - any value at or past 2,500 ms goes into the status file's "Next", as the Speed check's warnings do.

## 12. Pull requests

- **Not #233.** T19, `judgeReads` and these docs belong to `main` (P1.4b), the tail predates P1.5, and every website pull request's Screen check runs T19.
- **One `[normal]` pull request on `main`** (tests and docs only): Set A now. Set B joins it if the founder answers before it merges, and otherwise goes in its own.
  - Its own Screen check runs T19 under today's bound, so it can be blocked the same way.
  - If it is, it waits for Set B like everything else.
- **#233:**
  - It may merge on any run where every required check passes first time, with no re-run and no push made only to try again.
  - After Set B lands, it rebases. T44 inherits the bound through `SETTLED_FROM_MS`, and its doc comment's "2,000 ms" becomes "3,000 ms".
  - identity-machine.md 7.7 gains one line: the evidence ran the other way (the text route bursts, the API read doesn't).
- **#233's other failures in the same run have nothing to do with the purge:**
  - `social-join.spec.ts:96`, parts 1 and 2: the MCP server's instructions no longer contain `/skill.md`;
  - `identity-machine.spec.ts:101`, part 3: it expected no `x-robots-tag` on `/pim.md`, but every preview answer carries `noindex, nofollow` from `next.config.ts`.

  The builder's later commit `22a00d3e` already changes both journeys. Its next run shows whether that is enough.

## 13. Sources (read 20 December 2026; everything outside the repository is data)

- **Vercel, Purging Vercel CDN Cache** (last updated 15 December 2026), https://vercel.com/docs/caching/cdn-cache/purge:
  - delete versus invalidate, and `REVALIDATED` for "Tag-based deletion";
  - a purge covers the CDN, Runtime and Data caches;
  - "300ms global purges" belong to ISR;
  - limits count calls, not tags.
- **Vercel, Cache Status and Reasons** (last updated 24 November 2026), https://vercel.com/docs/caching/cache-status: `STALE`'s three reasons; `REVALIDATED`.
- **Vercel, Incremental Static Regeneration** (last updated 16 December 2026), https://vercel.com/docs/incremental-static-regeneration:
  - "all caches across all regions update within 300ms";
  - "propagates new content to all CDN regions through a global push pipeline";
  - the ISR cache lives in the function's region;
  - a failed refresh keeps the copy with a 30 s retry.
- **Vercel, @vercel/functions API Reference** (last updated 16 December 2026), https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package: `dangerouslyDeleteByTag` and its `revalidationDeadlineSeconds`.
- **The installed `@vercel/functions` 3.11.0**, `purge/types.d.ts`: the deadline defaults to 0, "deleted immediately". The promise "resolves when the delete is complete": it is accepted, not yet applied everywhere (2.2).
- **Vercel, Request Collapsing** (last updated 29 October 2026), https://vercel.com/docs/incremental-static-regeneration/request-collapsing.
- **Vercel KB, SWR CDN cache invalidation** (last updated 16 December 2026), https://vercel.com/kb/guide/swr-cdn-cache-invalidation: cache times are "best-effort and not guaranteed".
- **Vercel Community** threads 15920 (July 2025) and 32163: questions about regional propagation, with no answer from Vercel.

## 14. Advisor

Not consulted: the advisor isn't available in this cloud session.
