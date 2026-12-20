# Public pages at scale: the speed fix (P1.4b)

The expert's design for the stop in [pages.md](pages.md) section 8, rule 6: in the builder's local measurement two identity pages missed the standard budget's busy time (200 ms, with the Speed check's 50 ms tolerance): `/elements_250` (694 ms) and `/nobody` (252 ms). Budgets never move, and no check gets looser. This note finds where the time goes, fixes `/elements_250` by drawing slots below the first screen later, shows `/nobody` was noise, and keeps every check as strong as before. pages.md sections 4, 8, 10 and 13 and elements.md section 9 point here.

## 1. The decision

1. **`/elements_250`: each `.hz-slot` draws later.** It uses `content-visibility: auto` with a 30rem placeholder, so the browser skips styling, layout and painting for slots far below the window. The HTML stays whole and in order. Each slot also gets a transparent **room**: padding with an equal negative margin, 1.5rem above and below its host and as wide as the column's own padding at the sides. The room sits where drawing later clips painting, so no element's shadow or glow is ever cut. `pointer-events: none` keeps the room from taking a click. Measured locally against the same control: busy time fell from 488 ms to between 128 and 149 ms (two campaigns), about the control plus 60 ms. `/pim` and `/roundabout_radio/repairs` are unchanged, and so are load time, layout shift and bytes.
2. **`/nobody`: no change.** Its error shell is within noise of the prebuilt page: 76 against 68.5 ms over 12 interleaved runs, and 60 against 74 ms on the runner. The tagged 404 stays, with the one edge life (pages-preview.md C.2).
3. **The checks keep their strength.** Drawing later hides skipped slots from two checks, so both now draw every slot before they look:
   - the Screen check, for its layout checks and pictures;
   - the Speed check, for its contrast audits.

   The Speed check also adds a contrast run of the whole page in the light scheme for any page that draws later. New tests hold the room, the elements' ink and the frame's sheet.
4. **Measuring locally turns off the browser's testing field trials** (`--disable-field-trial-config`, which the Speed check now passes). Chrome for Testing applies them and Google Chrome doesn't. One of them did a whole-page layout 1.3 s after load, which made this container's numbers about twice the runner's.

## 2. Where the time goes

### 2.1 How it was measured

- **The method:** Lighthouse's mobile preset, as the Speed check runs it, against `next start` on this branch's build with the local database. Runs were interleaved with a control page in the same session, and only medians against that control count.
- **The control:** the prebuilt "Page not found", `/this-page-does-not-exist`.
- **The browser's field trials:** the container's `google-chrome` is Chrome for Testing 158, which applies Chromium's field-trial *testing* config. One feature in it runs a page-content extraction (`AIPageContentAgent`) about 1.3 s after load. That extraction styles and lays out the whole page, skipped parts included, inside Lighthouse's window. The control measured 167 ms with the trials and 73 ms without, against 74 ms on the runner. `--disable-field-trial-config` turns the trials off. Google Chrome, which the runner and the founder's Mac use, has no testing config, so the switch changes nothing there.
- **On the runner,** in the real Speed check on #232's preview, on machines scoring about 3,500 to 3,650:

  | Page | Busy time per run (ms) | Median (ms) |
  |---|---|---|
  | control | 74, 29, 58, 115, 92 | 74 |
  | `/pim` | | 43 |
  | `/nobody` | 113, 51, 60, 35, 123 | 60 |
  | `/elements_250` | 194, 142, 277, 277, 96 | 194 |

  `/elements_250` passed only just, with two single-run warnings. In a report-only trial on a machine scoring about 2,850, its median was 404 (392, 428, 404, 460, 313), which fails.

### 2.2 `/elements_250`

The page itself, at 412 px wide:

- 10,282 elements, 1,553 links and 310 running animations, 142,129 px tall;
- 1.8 MB of HTML, 59 KB compressed: flight data 1.17 MB, markup 596 KB, styles 37.8 KB.

Lighthouse's trace, with the field trials off (busy time 351 ms in that run), splits the time three ways:

1. **One 230 ms task of style and layout** around first paint:
   - layout, 102 ms over 17,916 layout objects;
   - style, 82 ms over about 11,083 elements;
   - pre-paint, 17 ms.

   Simulated at 4 times slower, it becomes about 460 ms, which counts about 115 ms of busy time. `all: revert` (elements.md section 9) is 30 to 40% of the style time. The first full style pass takes 41 to 55 ms without it and about 80 ms with it. It costs nothing in layout.
2. **Framework start-up and hydration:** about 35 and 39 ms observed, simulated as 141 and 157 ms, so about 200 ms of busy time. Of that, about 33 ms is the same start-up the control has.
3. **Animation frames:** off-screen animations can't run on the compositor, so frames of 12 to 20 ms tick on the main thread. Simulated, each is just over 50 ms.

With drawing later, about 65 ms of work is left on top of the control:

- framework start-up, 32 ms, the same as the control's 33 ms;
- parsing plus the placeholders' layout, about 38 ms;
- React, about 12 ms;
- the behaviours' mounts, 8 to 18 ms.

The animations in skipped slots stop ticking.

### 2.3 `/nobody`

There were 12 interleaved runs each against the prebuilt page, with the field trials off:

| Page | Median (ms) | Range (ms) |
|---|---|---|
| the prebuilt page | 68.5 | 38 to 94 |
| `/nobody` | 76 | 52 to 221 (one outlier) |

The runner's 60 against 74 agrees. On the 2,850-score machine it was 132 against 85, still well inside the budget. The builder's 252 came from the field trials and the session drifting upward: my own runs with the trials on drifted to a control of 227.5 and 474.5 for `/nobody`. **It's noise, so nothing changes,** and pages.md section 8, fact 8 (the lab's 221 against 224) stands.

## 3. The fix and its measured effect

Every number here is a local median, with the field trials off and runs interleaved.

| Campaign | Control | `/elements_250` | `/pim` | `/roundabout_radio/repairs` |
|---|---|---|---|---|
| A: real build of the slot rule with a 1rem room, 7 runs | 67 | 488 → **149** (105 to 185) | 76 → 82 | 81 → 75 |
| B: the final rule (section 6.1), served through a page-rewriting proxy, 5 runs | 42 | **128** (115 to 149); campaign A's build 136 | 76 | |

- **Unchanged:** load time (`/elements_250` 1.06 to 1.10 s either way), layout shift (0) and bytes (213 KB, of which 144.8 KB is code). The room changes padding only, so it costs nothing: B's two `/elements_250` numbers agree.
- **On the runner, expected:** `/elements_250` near the control plus about 60 ms, so about 75 to 150 ms depending on the machine. Only the runner can confirm this (section 10).

## 4. How the fix changes the way pages look, and how it doesn't

- **The clip.** `content-visibility: auto` also turns on paint containment, which clips painting at the slot's padding box. The library's ink reaches beyond its host by at most this much, counting shadows out to their full blur:

  | Element | How far beyond the host |
  |---|---|
  | about-me card | 8 px |
  | animated heading link boxes | 5 px |
  | sidebar link boxes | 4 px |
  | contact row | 8 px |
  | moon | 5 to 13 px |
  | blog list | **24 px**: its glow, `0 0 24px` |

  No element's boxes or text reach beyond its host. Each test below compared a slot drawn with its clip against the same slot on the same page without containment, looking only outside the slot's box. It covered every slot of `/pim`, `/roundabout_radio` and `/repairs` at 320, 412, 768, 1024 and 1440 px.
  - Plain `content-visibility` cuts the sidebar's and the about card's shadows.
  - A 1rem room cut a tail of up to 3 levels (of 255) from the blog list's glow.
  - The final room cuts nothing that differs by more than 1 level.
- **Where things sit.** Each host stays where it was, because the margin is exactly minus the padding. Inside a contained slot the browser rounds the slot's sub-pixel position once more. Text and borders can therefore land one device pixel from where they land today, as they would if anything above moved the element by half a pixel. Every slot of a contained build (with the 1rem room, where the rounding is the same) was compared against today's page at 320, 412, 768, 1440 and 2560 px, allowing a one-pixel shift. Only anti-aliasing differed, along curved edges (the rooms hub's roof) and text.
- **Clicks.** At 320, 412 and 1440 px, every test point in a room, in a gap or beside a host hit the layout behind. Points inside hosts hit the host.
- **Fit.** Nothing scrolls sideways at any width from 320 to 1440 px, or at 200% text. Below 58rem the slot's box spans the window exactly.
- **Behaviours.** All 62 on `/elements_250` report ready at load (in 126 ms), while their slots are skipped.
- **Accessibility.** Of Lighthouse's axe rules on `/pim`, only colour contrast changes. Its passes, violations and incomplete go from 99/0/21 to 88/0/32. Eleven texts in the blog list and the moon go "incomplete":
  - their real height runs past their 30rem placeholder into the next slot's;
  - axe can't then find their background;
  - Lighthouse doesn't fail "incomplete".

  With the checks' sheet the result is exactly 99/0/21 again, and every other rule is identical. On `/elements_250`, plain axe goes from 3052/0/660 to 2411/0/1301. Section 6.3 restores the audit's full strength.

## 5. Rejected alternatives

1. **A Suspense boundary per slot,** streaming slots later: React emitted 216 of 250 boundaries out of order (`<template>`, a hidden `<div>`, `$RC` scripts), which breaks "the HTML whole and in order".
2. **Server-built HTML strings per element** (`dangerouslySetInnerHTML`), to shrink the flight data: Next blocks `react-dom/server` in Server Components, and a serializer of our own would be security-sensitive.
3. **Mounting behaviours only once seen:** they would fill in visibly below the fold (elements.md open question 3) and break `behavioursReady`, for 8 to 18 ms.
4. **A cheaper host reset than `all: revert`:** a third of style time at best, none of layout, and a risk to P1.3b's pinned sheet (T35, T41).
5. **`content-visibility` with no room:** it clips the sidebar's and the about card's shadows at the host's edge.
6. **A 1rem room:** it cuts a 3-level tail from the blog list's 24 px glow. The 1.5rem room cuts nothing.
7. **`overflow-clip-margin`** to widen the clip: Safari doesn't support it, through 27.4.
8. **Drawing later only past some number of slots:** it means two paths through the frame, and the checks' changes are needed anyway.
9. **Pausing off-screen animations:** no clear gain was measured, and it changes behaviour. Drawing later stops them anyway.
10. **A lower element limit per page:** that's a product decision, and it isn't needed (section 11).
11. **A whole-page light contrast run for every page:** about 2 minutes more per Speed check, for pages that don't draw later. Detecting it after the last performance run is free.
12. **Changing `/nobody`'s 404,** to the prebuilt page or without tags: it's within noise.

## 6. Rules for the builder

### 6.1 The frame

1. **Move the frame's sheet into `product/web/lib/identity/frame-sheet.ts`,** plain TypeScript with no React: `export const FRAME_HREF = 'hz:frame@2'` and `export const FRAME_SHEET` (the lines joined by `\n`). `frame.tsx` imports both and re-exports them, and draws exactly as now.
2. **The sheet's whole text,** with only the last two lines new:
   ```css
   .hz-page{all:initial;font-size:1rem;-webkit-text-size-adjust:100%;text-size-adjust:100%;display:block;min-height:100dvh;background:Canvas;color:CanvasText;color-scheme:light}
   .hz-column{display:block;box-sizing:border-box;width:100%;max-width:58rem;margin-inline:auto;padding:1.5rem 1rem}
   @media (min-width:40rem){.hz-column{padding:2rem 1.5rem}}
   .hz-name,.hz-views,.hz-views>ul,.hz-views>ul>li,.hz-views>ul>li>a{all:revert}
   .hz-name,.hz-views>ul>li>a{overflow-wrap:anywhere}
   .hz-elements{display:grid;grid-template-columns:minmax(0,1fr);row-gap:2rem}
   .hz-slot{min-width:0;margin:-1.5rem -1rem;padding:1.5rem 1rem;pointer-events:none;content-visibility:auto;contain-intrinsic-block-size:auto 30rem}
   @media (min-width:40rem){.hz-slot{margin-inline:-1.5rem;padding-inline:1.5rem}}
   ```
   What each new piece does:
   - **`content-visibility: auto`:** the browser skips a slot's styling, layout and painting while it's far from the window, and draws it before the reader reaches it. Skipped text stays findable, focusable and in the accessibility tree.
   - **`contain-intrinsic-block-size: auto 30rem`:** a skipped slot's placeholder height, about a typical element's. `auto` keeps a slot's real height once it has been drawn.
   - **The room** (padding, with an equal negative margin): paint containment clips at the slot's padding box, so the room moves that edge out:
     - 1.5rem above and below the host;
     - at the sides, to the column's own padding edge: 1rem below 40rem and 1.5rem from 40rem, the same breakpoint as the column's.

     Below 58rem that side edge is the window's own edge. The negative margin leaves every host exactly where it is today.
   - **`pointer-events: none`:** the room never takes a click or a hover. The host's `all: initial` gives `auto` back to the element.
3. **Nothing else changes:** `PlacedElement`, `ElementStyles`, the host sheet, the elements and section 4's other rules all stay as they are. The room needs nothing new from the host. It is already `position: relative; isolation: isolate`, its own stacking context, so being inside a contained slot changes no painting order.

### 6.2 The Screen check (T25)

4. **Add `product/web/e2e/support/draws-later.ts`.** It exports:
   - `SHOW_ALL_SHEET = '*:not([hidden]){content-visibility:visible!important}'`, the checks' sheet. It only ever makes a check see more, and it leaves `hidden` alone.
   - `SHOW_ALL_SCRIPT`, script text that adopts that sheet (`new CSSStyleSheet()`, `replaceSync`, appended to `document.adoptedStyleSheets`). It is safe before or after load and never touches the DOM React owns.
   - `showAll(page)`, which evaluates it and waits two animation frames.
   - `drawnFirstScreen(page)`, which returns one line for each `.hz-slot` whose box meets the window but whose `.ik-host` fails `checkVisibility({ contentVisibilityAuto: true })`.
5. **In `fits at …`, on identity pages,** after `behavioursReady` and the existing expectations:
   1. Push each line of `drawnFirstScreen` as a failure.
   2. On `identity-elements-250`, fail with "drawing later is off" unless its last slot's host fails `checkVisibility({ contentVisibilityAuto: true })`.
   3. Check the hit points. For each slot drawn on the first screen:
      - `elementFromPoint` 8 px above its host's top edge, at the host's horizontal centre, must not be a `.hz-slot`, whenever that point is inside the window;
      - at the host's centre, when that is inside the window, it must be the host or inside it.
6. **On every page and at every view,** call `await showAll(page)` before `identityProblems`, `layoutProblems` and the founder's picture. The layout checks and the pictures then see every slot drawn, as a reader does by scrolling. The sheet is never added before step 5, so step 5 sees the page as served.

### 6.3 The Speed check (T26)

7. **`openBrowser()` adds `--disable-field-trial-config`** to its arguments.
8. **One helper for the contrast-only runs:** `contrastRun(tab, measured, scheme: 'light' | 'dark')` replaces `darkContrast`'s body. In order, it:
   1. sets the scheme;
   2. registers `SHOW_ALL_SCRIPT` with `tab.evaluateOnNewDocument`;
   3. runs Lighthouse with `onlyAudits: ['color-contrast']`;
   4. checks the scheme applied (the existing error);
   5. throws if any element still computes `content-visibility: auto` (the whole page wasn't drawn);
   6. in `finally`, calls `tab.removeScriptToEvaluateOnNewDocument(identifier)` and sets the light scheme again;
   7. returns `contrastOf(lhr, url)`.

   The warm-up and the performance runs never carry the sheet.
9. **Detect drawing later from the last performance run.** `measureRuns` keeps `drawsLater` from it:
   1. `tab.evaluate(() => location.href)` must equal that run's `lhr.finalDisplayedUrl`. If it doesn't, throw "the tab no longer holds <page>, so drawing later can't be detected".
   2. `drawsLater` is then `[...document.querySelectorAll('*')].some((el) => getComputedStyle(el).contentVisibility === 'auto')`.

   Lighthouse 13.6 leaves the page in the tab; checked.
10. **The verdicts.** For each page, the dark run is `contrastRun(…, 'dark')` as now. When `drawsLater` is true, a whole-page light run, `contrastRun(…, 'light')`, follows it.
    - `PageReport.contrast` gains `lightAsServed`, the performance runs' majority as today.
    - `light` is `lightAsServed && wholePageLight.passes`, or `lightAsServed` alone when the page doesn't draw later.
    - The whole-page run's problems are prefixed `whole page: `, as the dark run's are prefixed `dark scheme: `.
    - `passes()`, the table and the join and compare modes are unchanged. A report without `lightAsServed` still reads.
11. **The self-test's second page.** The self-test site also serves `/later`, measured with `measurePage` and one run:
    ```html
    <!doctype html><html lang="en"><head>
      <meta name="viewport" content="width=device-width"><title>Self-test, drawn later</title>
      <style>
        body { background: #fff; color: #111; }
        .later { content-visibility: auto; contain-intrinsic-block-size: auto 10rem; }
        .faint { color: #c8c8c8; }
        @media (prefers-color-scheme: dark) {
          body { background: #000; color: #eee; }
          .faint { color: #222; }
        }
      </style></head><body>
      <h1>A page that draws its parts later</h1>
      <div style="height: 6000px"></div>
      <section class="later"><div style="height: 12rem"></div><p class="faint">Too faint to read, in a part drawn later</p></section>
      <section class="later"><p>The next part</p></section>
      </body></html>
    ```
    The faint text sits where the next part's placeholder lies, which is exactly how the blog list's and the moon's texts escaped the audit. The self-test fails unless all three of these hold:
    - `lightAsServed` is true: the performance run measured the page as served;
    - `light` is false: the whole-page run caught the faint text;
    - `dark` is false.

    All three were checked here with Lighthouse 13.6. The existing page's assertions stay.

### 6.4 The elements' room (T23, T24)

12. **elements.md section 9 gains rule 5:** an element's ink stays within 1.5rem of its host on every side, and no part is `position: fixed`.
13. **T23,** in `product/packages/elements` next to `generated.test.ts`: no element version's CSS matches `/position\s*:\s*fixed/i`. Containment would pin such a part to its slot.
14. **T24,** in `product/web/e2e/journeys/elements.spec.ts` after T41, for every record in both engines, at window widths 320, 412, 768 and 1440 (height 900) with reduced motion:
    1. Open the record's sandbox page; wait for `behavioursReady` and `document.fonts.ready`; add T41's painted-reading sheet that turns motion off.
    2. For each copy the page shows (its own and `longest`), make the copy's host the only child of a `.hz-slot`: give its wrapper `div` the class, or add a new one around it. Add a `<style>` holding `FRAME_SHEET`.
    3. Scroll the slot's top 2.5rem below the window's top, wait two frames, and take a screenshot of the window.
    4. Set the slot's `content-visibility: visible !important`, wait two frames, take a second screenshot, and remove the setting.
    5. Fail on any pixel outside the slot's border box (rounded outward by 1 px) that differs by more than 2 of 255 in any channel.
    6. When the slot is taller than the window less 5rem, do the same with its bottom 2.5rem above the window's bottom.

    The final room measured at most 1.

### 6.5 Measuring locally

15. **Measure speed locally only:**
    - through the Speed check or with `--disable-field-trial-config`;
    - interleaved with the control, at least 7 runs each;
    - comparing medians only with a control from the same session.

    Before using `next start`, delete `.next/server/route-cache`. A production-mode run had left 404s for `/pim` and `/nobody` there.

## 7. Edge cases

1. **A slot on, or just below, the first screen** is drawn at first paint (T25). Load time and layout shift are unchanged (measured).
2. **A reader scrolling down:** the browser draws each slot before it arrives, and any size change happens below the window.
3. **A reader who jumps deep, then scrolls up:** a fragment link, the scroll bar or a restored position can each make the jump. Chrome, Firefox and Safari 27 and later hold the view by scroll anchoring. In Safari 18 to 26 the view can move once for each slot never drawn, by its real height less 30rem. Accepted: it's rare on short pages, and Safari 27 fixes it.
4. **Browsers without `content-visibility`** (Safari before 18) draw everything as today. The room stays transparent and lets clicks through.
5. **Find in page, a fragment, keyboard focus and screen readers** reach skipped slots, and reaching one draws it.
6. **Behaviours in skipped slots** mount and report ready at load. A behaviour must never wait to be seen before it reports ready, or `behavioursReady` times out (T25 on `/elements_250`).
7. **A new element whose ink reaches past 1.5rem** fails T24 at intake. Either the kit fixes the element, or a new frame sheet version grows the room within T22's limits.
8. **A `position: fixed` part** fails T23.
9. **The design chat changes the column's padding or the gap:** T22 fails until the room follows. The side room must equal the column's side padding, and the room above and below may be no more than the column's padding above and below.
10. **The rooms of neighbouring slots overlap by 1rem in the 2rem gap,** and the first slot's room reaches a few pixels under the views or the `h1`. This is harmless: the rooms are transparent and let clicks through, and nothing paints in a new order, because each host is already its own stacking context.
11. **A device pixel's difference against today,** inside a slot (section 4), is accepted.
12. **At 200% text** the room grows with the column's padding, since both are in rem. Nothing scrolls sideways at 320 or 412 px (measured).
13. **Lighthouse's own full-page picture** in an over-budget run's report shows skipped slots blank. That's cosmetic.
14. **Pages without slots** (`/nobody` and the site's own pages) are unchanged, and get no extra Lighthouse run.

## 8. The tests that must exist

| ID | File | What it proves |
|---|---|---|
| T22 | `product/web/lib/identity/frame.test.ts`, T4's, which already pins the sheet's exact text | The new text and `FRAME_HREF` `hz:frame@2`. The slot rule has `content-visibility:auto`, `contain-intrinsic-block-size:auto 30rem` and `pointer-events:none`. Read from the sheet's text: on each axis and at each width the slot's margin is minus its padding; its side padding equals the column's below and from 40rem; its padding above and below (1.5rem) is no more than the column's (1.5rem, 2rem). So hosts sit where they did, and the room never leaves the column or drifts from it |
| T23 | `product/packages/elements`, next to `generated.test.ts` | No element CSS has `position: fixed`, so containment can't pin a part to its slot |
| T24 | `product/web/e2e/journeys/elements.spec.ts`, after T41, in both engines | Every element's copies, at 320, 412, 768 and 1440 px, lose nothing to the slot's clip: no pixel outside the slot differs by more than 2 of 255 with containment off. That holds for the library now and for every element added later |
| T25 | `product/web/e2e/screens.spec.ts` with `support/draws-later.ts` (T18 added to) | Every slot on the first screen is drawn; `/elements_250` draws later; the room takes no click. Then the layout checks and pictures see every slot, so the Screen check is as strong as before |
| T26 | `product/web/e2e/speed-check.ts`, its self-test | On `/later`, the performance run passes the faint text, so it measured the page as served, while the whole-page light run and the dark run catch it. Contrast is checked on every slot in both schemes, and speed is measured as served |
| (kept) | The Speed check on the preview | Every identity page inside the standard budget (pages.md section 11's done-test) |

## 9. Changes to earlier designs

1. **pages.md section 13, change 10** ("not built unless a page needs it"): built, because `/elements_250` needed it.
2. **pages.md section 4:** `FRAME_HREF` is `hz:frame@2`, and the slot rule gains drawing later, the room and `pointer-events: none` (6.1). The sheet moves to `frame-sheet.ts`. **pages.md section 8, rule 6's first fix** is taken as refined here: `contain-intrinsic-block-size: auto 30rem` with the room.
3. **elements.md section 9:** new rule 5 (6.4). **elements.md open question 9's first watch item** is settled: `all: revert` is about a third of the style work on `/elements_250`, not the bottleneck. Drawing later skips it below the screen, so the fallback isn't needed.
4. **The Speed check:**
   - contrast-only runs draw every slot first;
   - a whole-page light run on pages that draw later;
   - `--disable-field-trial-config`;
   - the self-test's second page.
5. **The Screen check:** its checks and pictures draw every slot first, and T25 adds its assertions.
6. **Builder's departures** (section 6.4, T24; section 6.3, rule 8): T24 reads at one device pixel to a pixel and paints only the slot under test (the rest `visibility: hidden`, boxes kept), each picture taken again until two in a row agree, because with the whole sandbox page painted a pixel of the neighbouring copy's corner differed by 6 of 255 whichever way the slot was drawn; `contrastRun` also throws if the tab no longer holds the page it audited.

## 10. What only the runner proves

1. **The medians on GitHub's machines,** which vary (scores of about 2,850 to 4,200). Expect `/elements_250` at about 75 to 150 ms, and the other identity pages as before.
2. **WebKit:**
   - `content-visibility`;
   - `checkVisibility`'s `contentVisibilityAuto`;
   - T24's pixels under WebKit's blur;
   - T25's hit points.

   If WebKit's `checkVisibility` doesn't report skipping, T25's "draws later" assertion runs in Chromium only, and the pull request records it.
3. **The contrast runs on the preview,** with their run times. The extra light runs are for `/pim`, `/repairs` and `/elements_250`, about 5 to 15 s each.

## 11. For the founder and the open questions

Nothing to decide. The 250-element limit stays. There is one fallback, only if the runner's slowest machines still miss after this: a lower element limit per page (data-model section 12) would be a product choice. The recommendation is to keep 250, since drawing later makes the cost of below-the-screen elements almost nothing.

## 12. Advisor

Advisor: not available in this cloud session; not consulted.
