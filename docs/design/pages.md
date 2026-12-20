# Public pages at `hrizzup.com/username`: design (P1.4)

The expert's design for milestone P1.4, "Public pages at `hrizzup.com/username`, served from the edge; show and hide; links" (TRACKER; done-test: "A hand-made personal page and a business page are live on staging and fit every screen"). It builds on [data-model.md](data-model.md) (facts 21, 22 and 26; sections 4.11 to 4.15, 6.5 and 8; edge cases 8, 9, 27, 33 to 36, 48, 49 and 53) and [elements.md](elements.md) (sections 9 to 12 and 14; rule 9.2; open questions 3, 4 and 9), and departs from them only where section 13 says. Written 20 December 2026, before any code, in a cloud session, and revised the same day after review. Facts marked "lab" were reproduced with Next.js 16.4.6 (`next build`, `next start`) and Playwright's Chromium in scratch apps outside the repository; what only Vercel can show is proved by the preview tests (section 12).

## 1. The decision

- **Pages are ISR pages,** `app/[username]/page.tsx` and `app/[username]/[link]/page.tsx`, without `cacheComponents`: `revalidate = 3600`, an empty `generateStaticParams`, and `expireTime: 3600` for the site, so no copy outlives an hour. A page reads only `identity.public_page`, once per render, and never reads cookies, headers or the query.
- **Tags reach the edge copy through one helper:** a constant `unstable_cache` entry carries the page's tags (and, for anything that isn't a page, a 60-second life) into Next's ISR entry, and `addCacheTag` hands the same tags to Vercel. A write purges after its commit by deleting the tags (`dangerouslyDeleteByTag`, awaited, retried at 200 ms and 1 s), then once more 5 seconds later: longer than a render begun before the commit can take to read, draw and store.
- **Addresses that can't be a username never reach the page:** an `afterFiles` rewrite sends them to an address no route has, so they keep the site's server-built "Page not found", byte for byte as today. The console's hand-over address moves for the same reason.
- **The frame is a placeholder:** the browser's default text styles and font, the account's name as the one `h1`, the elements in the owner's order in one column, and a plain list of views when there are two or more. Its only values of its own are four placeholders that make it fit every screen (a 58rem column, the sandbox's padding, a 2rem gap, and the light scheme the elements already pin); the design chat replaces them (open question 1; section 15). Elements keep sizing by the viewport while pages are one column (elements.md open question 4).
- **Three sample pages come from a seed step in the Staging workflow:** the founder's two, `pim` and `roundabout_radio`, and `elements_250`, an unlisted test page at the database's limit of 250 elements, which the Speed check measures (elements.md rule 9.2's 250-element test). The step runs before staging's build whenever their files change or one of them is missing, so each new build serves them fresh. The same script runs on the Mac.
- **Five signed-in write calls** (`identity.accounts.create` and `.update`, `identity.elements.add` and `.setShown`, `identity.pages.publish`), in beta and never MCP tools, purge for themselves and answer `publicPage`. Each preview test uses them from a fresh sign-in of its own.
- **Production answers "not found" before any read** until launch, its API hides the calls, and the checks skip their writes there; the holding-page rule is untouched.
- **Two pull requests, both `[risky]`:** P1.4a, the write calls and the seed (the three pages land on staging); P1.4b, the pages, the rewrite and the checks.

## 2. Facts this design rests on

1. **The site today:** Next.js 16.4.6, no `cacheComponents`, no route with a numeric `revalidate`. `proxy.ts` hands strangers to `NO_SUCH_PAGE = '/_no-such-page'`, which no route matches today. `/this-page-does-not-exist` is the Speed check's "not found" page (`e2e/pages.ts`) and the console journey's reference, which asserts it is built on the server (`journeys/social-console-pages.spec.ts`, lines 133 to 153: `not.toContain('__next_error__')`, then every stranger's answer equal to it byte for byte).
2. **Why that matters** (R2, [#93](https://github.com/Zugzwang-world/hrizzup/pull/93), 10 November 2026): a page that calls `notFound()` answers Next's empty error shell and the phone builds "Page not found" with JavaScript; on GitHub's runner the console's busy time was 114 to 292 ms against 200, and 35 to 168 ms once it served the server-built page.
3. **Lab, ISR:** with `revalidate = 3600`, `generateStaticParams() => []` and `expireTime: 3600`, the build lists both routes as SSG (●); a found page answers 200 with `s-maxage=3600`, `x-nextjs-cache` MISS then HIT; `notFound()` (404), `redirect()` (307) and `permanentRedirect()` (308) are cached the same way. A 307 or 308 on a MISS carried its `location` header twice, with the same value; on a HIT, once (rechecked 20 December 2026).
4. **Lab, tags and life:** a constant `unstable_cache(async () => true, key, { tags, revalidate })` awaited during the render adds its tags to the entry's `x-next-cache-tags` for 200, 404 and 307 answers alike, and `revalidate: 60` turns a 404 or 307 into `s-maxage=60, stale-while-revalidate=3540` while found pages stay at 3600. Next adds the tags and the shorter life before it looks the entry up, so a hit and a miss behave the same (`next/dist/server/web/spec-extension/unstable-cache.js`, the `prerender-legacy` case). In Next's minimal mode, which Vercel runs, the tags go out with the page as `x-next-cache-tags`.
5. **Lab, purge:** `revalidateTag(tag, { expire: 0 })` for `identity:name:<name>` made the next request a MISS with the new text, for a cached page and a cached 404 alike. In a route handler Next runs it after the response has gone, so the caller can't await it or retry it.
6. **Lab, 404s:** `notFound()` in an ISR page always answers the error shell (`<html id="__next_error__">`, an empty body, with the title, `noindex` and the icon in `head`), even with a segment `not-found.tsx` (`getErrorRSCPayload` in `next/dist/server/app-render/app-render.js`). An address no route matches answers the prebuilt server-built page, `private, no-cache, no-store`. With `app/[username]` present and no rewrite, `/this-page-does-not-exist`, `/wp-login.php` and the proxy's `/_no-such-page` all answered the error shell, cached.
7. **Lab, the rewrite:** an `afterFiles` rewrite of addresses that can't be a username to the three-part address `/_/no-such/page` left static routes, public files and `/_next/image` alone, and answered the prebuilt page byte for byte and header for header as the proxy's hand-over to that address does (only `x-middleware-rewrite` differs, which the console journey already drops on the Mac), for a GET and for a server-action POST.
8. **Lab, speed** (this container, Lighthouse's mobile preset, 5 runs each; not GitHub's runner): median busy time 221 ms for the error-shell 404, 224 ms for the prebuilt 404 and 145 ms for a found page; largest content at about 615 ms for all three. In a bare app the error shell is no heavier than the prebuilt page, so R2's extra cost came with the console's own script. The absolute numbers say nothing about the budget.
9. **Lab, console:** with the site's `icon.svg` in the app, the error-shell 404's only console error is its own document's 404, which the journeys' watcher allows (`e2e/support/watch.ts`).
10. **Vercel** (team `hrizzup` is on **Pro**: `infra/vercel/README.md`, `docs/setup.md`; Vercel's docs on purging, ISR, `@vercel/functions` and cache status, read 14 to 20 December 2026): a tag purge clears the CDN, ISR and data caches of the project and the environment that sends it, within about 300 ms; Pro allows 200 purge calls a second per team (Hobby 50), averaged over 30 seconds, counting calls, not tags; a tag is at most 256 bytes, case-sensitive, with no comma, and an answer carries at most 128; `dangerouslyDeleteByTag` deletes (the next request renders) and throws on failure, `invalidateByTag` marks stale (the next request still gets the old copy); `@vercel/functions` does nothing off Vercel; `x-vercel-cache` says HIT, MISS, STALE, PRERENDER, REVALIDATED or BYPASS; ISR caches 200, 301, 302, 307, 308, 404 and 410 answers and keeps the old copy when a refresh fails.
11. **Elements** (measured from `product/packages/elements/src/generated/`): the eight stylesheets plus the host sheet are 37,205 bytes raw, 6,328 gzip, 5,564 brotli. React also carries each `<style>`'s text in the page's flight data, so a page holds it about twice. Only the divider centres itself; the others start at their host's left edge, each at most 340 to 880 px wide. Behaviours load on demand, only for the blog list and the moon, and both fill text in after hydration. Only the moon allows `for_you`.
12. **Shapes:** a username is `^[a-z0-9][a-z0-9_]{1,28}[a-z0-9]$` with a letter and no `__`; a link slug is `^[a-z]([a-z0-9-]{0,28}[a-z0-9])?$` with no `--` (`identity.usernames`, `identity.links`). Reserved names include `nobody`, `example` and `test`; `public_page` answers `no_name` for them.
13. **Lab, how Next matches:** a rewrite's source is matched without regard to case and with an optional trailing slash added (`modifyRouteRegex` appends `(?:\/)?$`): in `next start`'s router through `getPathMatch(source, { strict: true, removeUnnamedParams: true, sensitive: false, regexModifier })` (`next/dist/server/lib/router-utils/filesystem.js`), and in the routes manifest Vercel builds from (`next/dist/build/generate-routes-manifest.js`, through `buildCustomRoute` in `next/dist/lib/build-custom-route.js`, `sensitive: false`; the manifest says `caseSensitive: false`). Run through both, the pattern of section 3.3 left `/Pim`, `/PIM/`, `/Roundabout_Radio/repairs/`, `/_NEXT/x` and `/pim/bad.link` alone and rewrote `/a.b/`, `/A.B/x`, `/ab`, `/a__b`, `/123` and a 31-character name, the two agreeing on every sample. A proxy's matcher is a plain `new RegExp(matcher.regexp)` (`middleware-route-matcher.js`), so on `next start` a matcher `'/:path(.*[A-Z].*)'` ran for `/Bob` and not for `/bob`, and its `NextResponse.redirect(…, 308)` carried one `location`, every time.
14. **Lab, the description:** `description: null` in a page's `generateMetadata` drops the root layout's `description` from that page; every other page keeps it.
15. **Lab, text size (Chromium):** `all: initial` sets `font-size` back to `medium`, whatever the root's. With the root at 200% (32 px), `.hz-page` measured 16 px and its `h1` 32 px; with `font-size: 1rem` right after `all: initial`, 32 px and 64 px. With no `font-family`, the browser's default font applies (Times New Roman in Chromium).
16. **Playwright 1.64.1** refuses a screenshot taller than 32,767 pixels in WebKit on Linux (`validateScreenshotDimension` in `playwright-core`), which the Screen check's full-page screenshots of a 250-element page would cross.
17. **A big page's limits** (data-model 4.13; `20261219203500_identity_pages.sql`): 250 elements a page that aren't removed (hidden and for-you ones count; removed ones don't, so a page at the limit can be rebuilt); an element at most once per link (`placements`' key is `(link_id, element_id)`), so 250 placements on one link need 250 elements; a published snapshot of at most 1 MB as text; one element's settings at most 32 KB; 20 links. A sign-in may make 3 accounts a day (`HZI03` `per_day`), one person account and 10 business or organisation accounts. `public_page` on a 250-element page takes 2 to 9 ms (data-model fact 26).
18. **Identity's codes and counts:** a request ID reused for another request is `HZC01` (`common._replay`), not social's `HZS27`. `HZI10` carries `removed`, `custom_later` or `not_with_visitors`. The database counts a display name's 80 characters with `char_length`: code points, so an emoji is one.

## 3. Serving from the edge (part 1)

### 3.1 The routes

1. `app/[username]/page.tsx` and `app/[username]/[link]/page.tsx` each export `revalidate = 3600` and `generateStaticParams() { return []; }`, and set no `dynamic`, `dynamicParams` or `runtime`. The identity folders have no `not-found.tsx`, `loading.tsx`, `error.tsx` or `layout.tsx` of their own: the site's root layout and its not-found page apply.
2. `next.config.ts` sets `expireTime: 3600`. It changes only routes with a numeric `revalidate` (lab: a static route kept `s-maxage=31536000`).
3. Neither route, nor anything it imports, reads `cookies()`, `headers()`, `draftMode()`, `connection()` or `searchParams`: any of them at render time turns the page into an error (T9).
4. The helpers, in `product/web/lib/identity/`:
   - `tags.ts`: `nameTag(name)` = `identity:name:<name>`, `acctTag(id)` = `identity:acct:<id>` (data-model 4.12; `purge.ts` uses the same two); `tagPage(tags, life)` = `await unstable_cache(async () => true, ['identity-page', String(life), ...tags], { tags, revalidate: life })()`, then `addCacheTag(tags)` from `@vercel/functions` when `tags` isn't empty. The only `unstable_cache` in the website; it never holds data, though it is a server data-cache entry all the same (section 13, change 9).
   - `page.ts`: `parseAddress(username, link?)`, pure: both parts fit their shapes as they are → `{ name, link }`; both fit once lower-cased (ASCII letters only) → `{ recase: '/<name>' or '/<name>/<link>' }`; anything else → `{ bad: name or null }`, with the name when the name part fits as it is. `loadPublicPage(name, link)`, wrapped in React's `cache()` so `generateMetadata` and the page share one read: `transaction(database(), (c) => c.query('select identity.public_page($1, $2) as answer', [name, link]), { account: null, statementTimeoutMs: PAGE_READ_TIMEOUT_MS })`, with `PAGE_READ_TIMEOUT_MS = 3000` exported (section 3.2, rule 5 is built on it). No data cache, no Redis.
   - `model.ts`: `pageModel(name, answer)` → the title, `noindex`, tags and life, the redirect target, and the renderer's input (section 4, rule 5).
5. The page, in this order:
   1. `identityEnabled()` (`lib/env.ts`, false on production) else `notFound()`, before anything else;
   2. `parseAddress`: `recase` → `permanentRedirect(path)` (308), no tags, no read; `bad` → `tagPage(name ? [nameTag(name)] : [], 60)`, then `notFound()`;
   3. `loadPublicPage`. An exception propagates: a 500, which Vercel doesn't cache, and on a background refresh it keeps the old copy. A failed read never becomes a 404;
   4. `found: false` with `redirect` → `tagPage([nameTag(name), nameTag(redirect.username)], 60)`, then `redirect(target)` (307), `target` = `/<redirect.username>`, plus `/<redirect.link>` when the answer names one;
   5. `found: false` otherwise (`no_name`, `no_link`, `unpublished`) → `tagPage([nameTag(name)], 60)`, then `notFound()`;
   6. found → `tagPage([nameTag(name), acctTag(account.id)], 3600)`, then draw (section 4).
6. `generateMetadata` never throws and reads nothing unless `identityEnabled()` holds and `parseAddress` gives a name as it is. It answers `{}` for everything but a found page, for which it answers the title (section 4, rule 8); `description: null`, so a person's page drops the site's own summary instead of describing them as Hrizzup (fact 14; P1.5's structured labels may give it the account's own words); and `robots: { index: false }` when the account is unlisted, the account is unclaimed or the link is unlisted (data-model, section 8).
7. P1.4 tags nothing `identity:directory`: no list exists until P1.5.
8. Links between views are plain `<a href>`: a full page load, never Next's client router, which keeps a visited page for 300 seconds (`x-nextjs-stale-time`).
9. **One `location` per redirect.** `next start` repeats the header on a MISS (fact 3), so T21 asserts exactly one `location` value on the 308 at the edge, on a MISS and on a HIT. If Vercel passes two through, the fallback for capitals:
   - `proxy.ts` gains matchers only for one- and two-part addresses holding a capital letter, never under `_next` or `_vercel` (whose file names have capitals);
   - its proxy answers `NextResponse.redirect(new URL(recase, request.url), 308)` when `parseAddress` gives `recase`, and passes everything else through with a response header `x-hz-proxy: pass`. Lab: one `location`, every time (fact 13);
   - its test also reads `/pim` and expects no `x-hz-proxy`: if Vercel compared the matcher without regard to case, every page visit would run the proxy.
   The 307 can't be shown at the edge until P2's rename call exists (section 12); it shares the 308's code path, so its fix, if one is ever needed, comes with that call.

### 3.2 Purging (data-model 4.12, made exact)

1. `lib/identity/purge.ts` exports `purgeTags(purge)` (the account's tag when `purge.account` is set, each name's, `identity:directory` when `purge.directory`; sorted, no repeats) and `purgePublicPages(purge): Promise<PublicPage>`, with `PublicPage = 'updated' | 'within_an_hour' | 'unchanged'`.
2. Each write call runs it after `transaction()` has returned, so after the commit; never inside it.
3. No tags → `'unchanged'`, no call.
4. On Vercel (`process.env.VERCEL`): one `dangerouslyDeleteByTag(tags)` call with every tag. On a failure (a throw, including the 429 of Vercel's purge limit) wait 200 ms and try again, then 1,000 ms and once more. The first success → `'updated'`; three failures → log `identity purge failed` with the tags and the error's message, and `'within_an_hour'`.
5. Either way, then `waitUntil(sleep(SECOND_PURGE_MS).then(() => dangerouslyDeleteByTag(tags)).catch(log))`, from `@vercel/functions` as `lib/api/edge-cache.ts` uses it: once, never retried. `SECOND_PURGE_MS = 5000`.
   - It clears a copy that a render which read the database before the commit wrote after the first purge. Such a render took its snapshot before the commit and reads for at most `PAGE_READ_TIMEOUT_MS` (3,000), so 5,000 leaves it 2 seconds to draw and store. T5 holds `SECOND_PURGE_MS >= PAGE_READ_TIMEOUT_MS + 2000`, so neither moves alone.
   - Rejected, a read timeout under 1.5 seconds beside data-model's 2-second purge: a read that times out is a 500 for the visitor, with no older copy to fall back on after a delete, and it would leave a 250-element page about a second to draw and store. Waiting 3 seconds longer costs only an idle `waitUntil` per visible write, and it keeps the second purge well clear of the purge test's 1.5-second window (section 12).
6. Off Vercel (`next start` on the Mac, the tests): `revalidateTag(tag, { expire: 0 })` for each tag, then `'updated'`. (`next dev` caches no page.)
7. Never `invalidateByTag` for pages: the next visitor would still get the old copy. `refreshEdge` keeps using it for the API's public reads, where that is fine.
8. Cost: two purge calls per write that changes what visitors see (up to four when the first fails), so Pro's 200 a second covers about 100 such writes a second.

### 3.3 Addresses that aren't a page

1. `product/web/lib/routing/no-such-page.ts` exports `NO_SUCH_PAGE = '/_/no-such/page'`: three parts, so neither `[username]` nor `[username]/[link]` can match it, and no folder of `app/` does (T7). `proxy.ts` imports it in place of its own `'/_no-such-page'`.
2. `product/web/lib/routing/rewrites.ts` exports `NOT_A_USERNAME` and `identityRewrites()`; `next.config.ts` answers `rewrites()` with `{ beforeFiles: [], afterFiles: identityRewrites(), fallback: [] }`:
   ```ts
   export const NOT_A_USERNAME =
     '(?!(?:_next|_vercel)(?:/|$))(?!(?=[A-Za-z0-9_]*[A-Za-z])(?![A-Za-z0-9_]*__)[A-Za-z0-9][A-Za-z0-9_]{1,28}[A-Za-z0-9](?:/|$))[^/]+';
   export const identityRewrites = () => [
     { source: `/:name(${NOT_A_USERNAME})`, destination: NO_SUCH_PAGE },
     { source: `/:name(${NOT_A_USERNAME})/:link`, destination: NO_SUCH_PAGE },
   ];
   ```
   `afterFiles` runs after static routes and files and before dynamic routes, so every page, route and file of the site answers first. The pattern admits capitals, so `/Pim` reaches the page and its 308; Next's and Vercel's own prefixes are never rewritten. Next matches these sources without regard to case and with an optional trailing slash (fact 13); the pattern holds either way, and T6 proves it through Next's own matching code.
3. So `/this-page-does-not-exist`, `/wp-login.php`, `/.env`, `/ab`, `/a__b` and `/.git/config` get the site's prebuilt "Page not found": no function, no read, no cache entry, exactly as today.
4. What still reaches the identity routes and answers their own 404 (the error shell, `noindex` from Next, 60 seconds): username-shaped names with no page (`/nobody`, `/api`), and a username-shaped name with a link that can't be a slug (`/pim/Bad_Link`, without a read).
5. A dynamic route under a top-level folder that isn't username-shaped would be shadowed by rule 2: T8 refuses one.
6. **P1.5's dotted addresses:** data-model 4.11 plans machine-readable forms at `/<name>.<ext>`, which rule 2 sends to not-found (a dot makes a part not username-shaped). P1.5 serves them at a reserved sub-route (`/<name>/<word>`, which needs no rewrite change; T8), or adds a `beforeFiles` rewrite of `/<username>.<ext>` to such a route. A `beforeFiles` rewrite runs before the site's files, so it must leave `/llms.txt`, `/llms-full.txt` and `/skill.md` alone: they are `<name>.<ext>`-shaped. Either way P1.5 updates T6 and T21's walk.

### 3.4 Rejected alternatives

- **`cacheComponents` with `'use cache'`, `cacheTag` and `cacheLife`:** Next 16's own way, but it moves the whole site to partial prerendering and changes every page's segment settings; a milestone of its own.
- **Rendering every request, cached with `Vercel-CDN-Cache-Control`:** Vercel says not to set it on pages Next caches, and ISR gives the same edge copy with durable storage and one render for many waiting visitors.
- **A route handler that writes the page's HTML:** loses React's style hoisting and the hydration the behaviours rely on.
- **Extending `proxy.ts` to identity addresses:** the proxy runs before the cache on every request, so every visit would run a function.
- **`revalidateTag` for purges on Vercel:** a route handler runs it after answering, so the call can't wait for it or retry it.
- **`invalidateByTag`:** the next visitor gets the old page; "at once" needs a delete.
- **`dynamicParams = false` with the names listed at build:** a new account would need a deploy.
- **A server-built 404 for names that don't exist:** Next 16 has none for a dynamic page. The only ways are a soft 404 (status 200: wrong for search engines and agents) or a redirect to a fixed address (the address bar loses the name). The error shell is measured instead (section 8, rule 6).
- **Prerendering the sample pages at build:** builds would read staging's database.

## 4. The page frame (part 2)

Everything here is a **placeholder** until the design chat's layout vocabulary. The frame draws with the browser's own default text styles and font. Its only values of its own are four placeholders, there so every screen fits and each element gets the width its sandbox page was checked at: the 58rem column, the sandbox's padding, a 2rem gap between elements, and the light scheme the elements already pin. Open question 1 and section 15 hand all of it to the design chat.

1. `lib/identity/frame.tsx` draws:
   ```html
   <div class="hz-page" data-page="identity">
     <main class="hz-column">
       <h1 class="hz-name">{display name}</h1>
       <nav class="hz-views" aria-label="Views"><ul><li><a href="/roundabout_radio" aria-current="page">…</a></li>…</ul></nav>
       <div class="hz-elements">
         <div class="hz-slot"><PlacedElement element={…} /></div>
       </div>
     </main>
   </div>
   ```
   with `<ElementStyles styles={…} />` and the frame's sheet as `<style href="hz:frame@2" precedence="hz">` (`@2` since P1.4b's speed fix, [pages-speed.md](pages-speed.md)). The `nav` appears only with two or more views; `hz-elements` only when something is drawn; one `hz-slot` per drawn element, in the answer's order.
2. The frame's sheet, its whole text:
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
   - the last two lines are P1.4b's speed fix ([pages-speed.md](pages-speed.md), 6.1): slots below the screen draw later, inside a transparent room that lets clicks through, so drawing later's clip never cuts an element's shadow or glow and no host moves. The text lives in `lib/identity/frame-sheet.ts`;
   - every selector is a `.hz-` class or a child chain from one, so nothing reaches inside an `.ik-host` (elements.md section 9: nothing styles a host from outside);
   - `font-size: 1rem` and `text-size-adjust: 100%` come right after `all: initial`, as in the host sheet. `all: initial` would otherwise set the text back to 16 px whatever the reader's text size (fact 15), so at 200% the frame's heading and links wouldn't grow;
   - no `font-family`: the browser's default font, the same one the elements start from (open question 1);
   - `all: revert` gives the frame's own heading, list and links the browser's defaults, beating Tailwind's preflight, which sits in a layer;
   - `Canvas`, `CanvasText` and `color-scheme: light` are the browser's own light colours, matching the host sheet's pinned light scheme, so the Speed check's dark-scheme audit sees black on white, never elements on the site's dark body;
   - the four placeholders: the padding is the sandbox's (`px-4 sm:px-6 py-6 sm:py-8`); 58rem less 2 × 1.5rem is 880 px, the widest element, so up to 928 px wide each element gets exactly the room its sandbox page gave it, where it passed the screen check, and above that at least its own largest width; the 2rem gap is the sandbox's space between its sections (`mt-8`); the light scheme is above.
3. `hz-slot` is the frame's own layout element (elements.md: "P1.4 places hosts by wrapping them"): a host fills its slot's width and the element sizes itself inside. Only the divider centres itself; the rest start at the left edge.
4. **The `h1`** is always the account's display name, drawn by the frame, visible, in the browser's default heading style. No element draws an `h1` (the kit's rule), so a page has exactly one. A page with nothing drawn shows the `h1` alone (data-model, "draws the account's name alone").
5. **Drawing elements:** `prepareElements(answer.elements.map((e) => ({ key: e.element, version: e.version, settings: e.settings, instance: e.id })))`; an element's UUID fits the renderer's instance rule. Only `ok` results are drawn, in order. `unknown_element` and `bad_settings` are skipped and logged once per render with the account's ID, the key, the version and the reason, never the settings. `answer.page.theme`, `answer.page.layout` and each element's `layout` are read and ignored until the layout vocabulary.
6. **Views:** only with two or more entries in `answer.links` (the listed links). Each is `<a href>` to `/<username>` (the root) or `/<username>/<slug>`. The root is always labelled with the display name: a root link has no title, and the database refuses any change to it (`HZI07`). Every other link is labelled with its title, else its slug. The current one carries `aria-current="page"`.
7. No site header, footer or Hrizzup mark: the page is the owner's (open question 1).
8. **`<title>`,** through the root layout's template (`%s · Hrizzup`): the display name on the root link; `<link title, else slug> · <display name>` on any other. Every title matches the journeys' `/Hrizzup/`.
9. Nothing of the members' view: no draft, no for-you element, no placeholder for an unknown element (section 13, change 5).

**elements.md open question 4, settled: keep the viewport for now.** In one full-width column an element's box is the viewport less the frame's padding, exactly as on its sandbox page, so its `@media` and `vw` rules still describe its own box. When the layout vocabulary first puts elements side by side: the kit moves to container queries in new element versions (`@container` for `@media`, `cqi` for `vw`); a new host sheet version gives every host `container-type: inline-size`; and the frame gives every slot a definite width (grid tracks), which inline-size containment needs.

Rejected:
- **A root layout of the pages' own** (two root layouts in route groups): every existing route would move into a group, and the site's not-found would change, to save one reset rule.
- **Centring elements narrower than the column:** a host can't shrink to its element without styling it from outside, and percentage widths then resolve against a shrinking box. Alignment belongs to the layout vocabulary.
- **The site's header, footer, holding-page colours or `system-ui` font around pages:** design the design chat hasn't given.
- **A visually hidden `h1`:** fails the layout check (elements.md open question 2).

## 5. The sample pages (part 3)

### 5.1 Where the seed runs: in the Staging workflow (recommended)

**Decision:** step "2d" of `.github/workflows/staging.yml`, after the scheduled jobs (2c) and before the staging branch moves (3), runs `product/web/scripts/seed-pages.ts` when needed. The same script still runs on the Mac with `infra/doppler/run stg -- pnpm --filter @hrizzup/web seed-pages`.

Why: relays now run in the cloud without Doppler, so a Mac-only seed waits for a person. In the Staging workflow it runs unattended, only from `main`, with the keys the job already loads (masked), after the database changes it needs. And because it runs before the build, the new deployment, whose edge copies start empty, serves the pages fresh, so the seed needs no purge, which it couldn't send from outside Vercel anyway.

Rejected:
- **Only on the Mac** (data-model's plan): a person must run it, and a re-run off Vercel can't purge, so staging shows the old page for up to an hour.
- **A separate workflow started by hand:** someone must start it, it can't be ordered after the Staging run (`workflow_run` is banned here), and it would need a purge.
- **Through staging's own API:** it needs a dozen more public calls (links, placements, removals) that P2 designs.

### 5.2 The step

1. `.github/scripts/seed_pages.py` decides and runs. The step gives it `EVENT: ${{ github.event_name }}` through `env:` only; what changed it reads from git (rule 2).
2. It seeds when any of these holds: `EVENT` is `workflow_dispatch`; `origin/staging` (`refs/remotes/origin/staging`, the last commit the workflow fully processed, since step 3 moves the branch only after 2d) is missing or isn't an ancestor of `HEAD`; `git diff --name-only --no-renames origin/staging HEAD` lists a **seed file** (a path under `product/web/scripts/pages/` or `product/web/scripts/seed/`, or `product/web/scripts/seed-pages.ts`); or, through `infra/supabase/database_url.py run session -- psql`, `identity.public_page(<name>, null)->>'found'` isn't `true` for a name in `product/web/scripts/pages/usernames.txt`. *Changed in the review of P1.4a:* the first plan compared with the push's `github.event.before`, which misses a seed file changed in a push whose Staging run GitHub cancelled (it drops queued runs when merges come fast) or whose own run failed at 2d; `origin/staging` is only ever behind such a change, so the next run sees it. The job's checkout has the whole history (`fetch-depth: 0`), so every branch, `staging` included, is there.
3. To seed: `pnpm --filter @hrizzup/web seed-pages`. Otherwise it prints "The sample pages are up to date" and exits 0. The seed's packages are installed with the database's, before any key is in the job: the existing step becomes `pnpm install --frozen-lockfile --filter @hrizzup/database --filter "@hrizzup/web..."`, so no install runs beside staging's keys, as the workflow intends (install scripts stay off but `allowBuilds`' two). Every Staging run installs them, since only the database can say whether a page is missing.
4. It prints only names, counts and outcomes; every key is the job's, already masked.
5. **A failed seed fails the job only when a seed file changed since `origin/staging`, or when that base is unknown** (rule 2's `git diff`; the base is unknown when the ref is missing or isn't an ancestor of `HEAD`: the strict reading, since a seed file may then have changed and the job can't say it didn't; a run started by hand follows the same rule). Then the merge broke what its files describe (T14 should have caught it on a fresh database), and that merge isn't built on staging. Any other failure (a missing page that can't be seeded again, a name taken or held on staging, a run started by hand with no seed file changed) writes a `::warning::` and a line to the job summary (`$GITHUB_STEP_SUMMARY`: the page's name and the outcome, nothing else), exits 0, and staging deploys, so one broken sample page never blocks every later merge. To put the pages back after someone deletes them: Actions, Staging, Run workflow. **A sample page deleted on staging leaves its name held for 30 days**, and the seed then fails with `HZI01` ("taken or held on staging"): the held name must first be cleared by hand in staging's `identity.usernames` (delete the row whose `state` is `'held'` and `account_id` is null). That is a direct change to staging's data, which CLAUDE.md allows; the seed never does it.

### 5.3 The script

`product/web/scripts/seed-pages.ts` (package script `seed-pages`: `node scripts/seed-pages.ts`), with its work in `product/web/scripts/seed/core.ts`, which imports only `@hrizzup/db`, `@hrizzup/core`, `@hrizzup/elements` (its contract entry) and the page files, so the Database check's test can import it by path (T14).

1. **Staging only,** before any connection or write: `stagingKeys()` (`e2e/support/test-accounts.ts`) must answer staging's keys, and `DATABASE_URL`'s user must be `postgres.<staging's project ID>` (from `infra/supabase/project/settings.json`, as `stagingKeys()` reads it) on Supabase's pooler (a host ending `.pooler.supabase.com`): the check `infra/supabase/database_url.py` makes. Else exit 1, naming the rule that failed and never a value. `stagingKeys()` alone checks only `SUPABASE_URL`, so a stray `DATABASE_URL` could otherwise write another project's pages.
2. Check every page file by section 5.4's rules; any problem → exit 1 before any write.
3. `ensureTestAccount(keys, 'delivered+seed-pages@resend.dev')`: the seed's own sign-in (no password, no Google identity, never sent an email).
4. One pool from `DATABASE_URL` and `SUPABASE_DB_PASSWORD` (`lib/db.ts`'s `databaseAddress`). For each page file, **one** `transaction(pool, work, { account: seedUser, statementTimeoutMs: 10000 })`, so a page is rebuilt whole or not at all (about 500 statements for `elements_250`, each under its own 10-second limit):
   1. `identity.my_accounts()`: the account with the file's username, else `create_account(uuidv7(), kind, username, displayName)`. `HZI01` → exit 1 with "<name> is taken or held on staging: choose another name in its page file" (a deleted page's name is held for 30 days; rule 5 of 5.2 says how it is cleared). `HZI03` `per_day` → exit 1 with "<name>: the seed's sign-in has made its 3 accounts for today: run again tomorrow" (the three page files use all three on the first run);
   2. `update_account` when the display name or `listed` differ;
   3. `identity.draft(page)`: `remove_element` for every element, `remove_link` for every link but the root. The root link is never changed: the database refuses any change to it (`HZI07`), and every page file's root is exactly what `create_account` makes (section 5.4, rule 2);
   4. `add_link` for each other link, in file order;
   5. for each link in file order, each element name in its list: the element's first placement → `add_element(uuidv7(), page, key, version, kind, settings, linkId, null)`; a later one → `place_element(uuidv7(), linkId, elementId, null)`; then `set_shown(uuidv7(), elementId, false)` for each `shown: false`;
   6. `publish(uuidv7(), page, <the last answer's draft_revision>)`;
   7. read back `public_page(username, slug)` for every link: `found` true and the drawn element keys in the file's order (hidden ones left out), else throw, which rolls the page back.
5. Print `<username>: published version <n> (<elements> elements, <links> links)`.
6. Run anywhere but GitHub, it also prints: "Staging's copies of these pages refresh within an hour, or at its next build."

### 5.4 The page files

1. `product/web/scripts/pages/`: `types.ts` (`PageFile`), `pim.ts`, `roundabout-radio.ts`, `elements-250.ts`, `index.ts` (`pageFiles`), and `usernames.txt` (one name a line, for the step's check).
2. `PageFile = { username; kind; displayName; listed: boolean; links: [RootLink, ...OtherLink[]]; elements: Record<string, { element; version; kind: 'for_visitors'; shown?: false; settings }> }`, with `RootLink = { slug: null; title: null; listed: true; elements: string[] }` and `OtherLink = { slug: string; title: string | null; listed: boolean; elements: string[] }`. The root comes first, once, exactly as `create_account` makes it, since nothing can change it later (T12).
3. **`pim`:** a person, "Pim Okonkwo-Reyes" (the kit's own sample person), listed, one link holding all eight elements, the blog list and the moon last.
4. **`roundabout_radio`:** a business, "Roundabout Radio Repair", listed. The root: the about card, the contact row, the rooms hub and the divider. `repairs` ("Repairs", listed): the sidebar boxes, then the blog list.
5. **`elements_250`:** a business, "Elements at scale (a test page)", unlisted, so its page is `noindex` and in no list. Its root link holds exactly 250 elements, the database's limit (fact 17), each a copy of one of `pim`'s, settings and all: the first 188 cycle through `pim`'s six elements without a behaviour, in `pim`'s order; the last 62 alternate the blog list and the moon, so only a behaviour ever sits below a behaviour (section 8, rule 4).
   - Within every limit: 250 elements, which a re-run can rebuild because it removes them first and removed elements don't count; 250 placements on one link; one link of 20; settings under half the 1 MB snapshot (T12); each element far under 32 KB.
   - Its copies repeat the same settings, so its compressed bytes are a floor for a real 250-element page. What it measures is the work 250 elements make: styling, layout, hydration and raw size (section 8, rule 5).
6. Content is made up. Addresses only under `example.com` or `example.org`, mail only `@example.com`, no `tel:`; image slots keep their record's default; nothing is uploaded. No page file's name starts with `run_`, the checks' own prefix (section 6.3).

Rejected: **JSON files** (no types, no comments); **random sample settings** (the pages would change on every run); **the kit's default settings for `elements_250`** (the contact row's default mails `.example`, outside rule 6, and `pim`'s settings are already checked).

### 5.5 The order of pull requests

P1.4a (the write path and the seed) merges first, and its Staging run seeds the three pages. P1.4b's Screen and Speed checks then read them on its preview, which uses staging's database. P1.4 changes nothing in the database, so neither waits for a migration.

## 6. The write path (part 4)

### 6.1 The calls

An `identity` area in `@hrizzup/api` (`src/identity/contract.ts`, its examples beside it as social's are, joined once in `src/contract.ts`). Every call: POST; meta `{ caching: { kind: 'personal' }, beta: true, mcp: false }` (`live` once built); made signed in on the website or in the app, never with a key; strict inputs. Every write takes `requestId` (the house's UUID field) and passes it to the database as `request_id`.

| Call | Address | Input | Answer | Database |
|---|---|---|---|---|
| `identity.accounts.create` | `/identity/accounts` | `requestId`; `kind` (`person`, `business`, `organisation`); `username` (1 to 64 characters); `displayName` (one line, 1 to 80 characters counted in code points) | `account`, `role: 'owner'`, `page: { id }`, `rootLink: { id }`, `publicPage` | `create_account` |
| `identity.accounts.update` | `/identity/accounts/{id}` | `id`, `requestId`, `displayName?` (as above), `listed?` (at least one) | `account`, `publicPage` | `update_account` |
| `identity.elements.add` | `/identity/pages/{id}/elements` | `id` (the page), `requestId`, `element` (its key), `version`, `kind` (`for_you`, `for_visitors`), `settings` (an object), `linkId?`, `beforeElementId?` | `element: { id, revision }`, `placement: { linkId, position }`, `page: { draftRevision }`, `publicPage` | `add_element` |
| `identity.elements.setShown` | `/identity/elements/{id}/shown` | `id`, `requestId`, `shown` | `element: { id, shown }`, `publicPage` | `set_shown` |
| `identity.pages.publish` | `/identity/pages/{id}/publish` | `id`, `requestId`, `draftRevision` | `version: { number, publishedAt }`, `unchanged`, `publicPage` | `publish` |

- `account` is `{ id, kind, username, displayName, listed, claimed, createdAt }`, built field by field from `_account_view` (as `lib/social/agent-shapes.ts` builds its answers). `publicPage` is section 3.2's: `updated` (visitors see the change now), `within_an_hour` (the edge didn't take the purge), `unchanged` (nothing visitors see changed).
- `displayName` counts as the database does (`char_length`, fact 18): the one-line rules of social's `oneLine`, with its length checked by the code-point count `social/common.ts` uses for `longText` (`characters()`, exported for it), never zod's `.max`, which counts UTF-16 units and would refuse 80 emoji the database takes.
- `kind` for `add` holds only the two kinds P1 allows. `with_visitors` is outside it, so it is a 400; widening the enum when the shared store exists is an addition, which the breaking-change check allows.

### 6.2 Rules

1. Order in every call: the session (401, or 403 `key`) → the `identity-write` limit → the `identity-publish` limit (publish only) → the website's own checks → `transaction()` as the signed-in user → `purgePublicPages(answer.purge)` → the answer, without `purge`.
2. The website's own checks: `create` normalises the username (trim, lower case) and refuses one that isn't username-shaped (400). `add` refuses an element it doesn't have (`findRecord(element, version)`; 422 `unknown_element`), settings with problems (`checkSettings`; 400, each problem in `data.issues`), and a kind its record doesn't allow (422 `kind_not_allowed`). `with_visitors` never gets this far: the strict input refuses it (400, section 6.1). It is the validator the seed and the renderer use.
3. Database refusals, in `lib/identity/errors.ts` (shaped like `lib/social/errors.ts`): `HZI01` taken → 409 `username_taken`, reserved → 422 `username_reserved`; `HZI03` → 422 with its detail as the reason (`person_account`, `owned_accounts`, `per_day`); `HZI04` → 422 `email_not_confirmed`; `HZI05` → 409 `stale_draft`; `HZI06` → 422 `page_full`, `element_too_big` or `page_too_big`; `HZI10` → 422 with its detail as the reason (`not_with_visitors`, `custom_later`, `removed`: the strict input and rule 2 keep each from these five calls, so it is a backstop); `HZC01`, a request ID used for another request → 409 `request_reused`, with the message social's map gives its own `HZS27`; `P0002` → 404 "No such account" (or page, element, link); `42501` → 403 `role`; `22023` → 400 with the database's message as one issue; `DatabaseBusyError` and a missing database → 503 (`databaseCall`).
4. Declared errors: identity's own builder, `identityCall = call.meta(identityMeta).errors({ ...errors.unauthorized('Not signed in'), FORBIDDEN: { status: 403, message: 'This is not yours to change, or the call used a key: see data.reason', data: z.object({ reason: z.enum(['key', 'role']) }) }, ...errors.tooMany('identity_write', 'identity_publish') })`, plus each call's own `errors.notFound`, `errors.conflict` and `errors.refused` with the reasons in rule 3.
5. Rate limits (Upstash sliding windows in the house limiter's shape: a one-second timeout, failing open), keys from `redisKey`: `<env>:rate:identity-write:<user id>`, 120 a minute, on every call; `<env>:rate:identity-publish:<user id>`, 10 a minute, on publish. Both key on the signed-in user, the only ID known before any read that a caller can't choose: a page or account ID from the request would let anyone signed in spend another page's limit (section 13, change 4). `identity-name-check` waits for a name-check call (P2).
6. Production: `identityEnabled()` joins `isReachable` (`lib/api/reachable.ts`), so every `identity.*` call answers "No such call" there, as social's calls do.
7. A replayed request ID gets its stored answer, and its purge runs again, which is harmless.

### 6.3 Run accounts

1. Each preview test that writes makes its own fresh sign-in: `newRunTrader(keys, playwright, baseURL, engine, purpose)` (`e2e/support/run.ts`), which adds a random part to every try's address, so a retry starts clean and never meets a sign-in's limits (3 new accounts a day, one person account). Purposes `id-api` (T17) and `id-pages` (T19): the helper adds `-` and 4 characters, and the whole must fit `runAddress`'s 16.
2. Each makes a **business** account, display name "Check run", username `run_` + the 8 hex characters that end `runKey()` + 4 random hex characters (16 characters, username-shaped). A `username_taken` answer gets one new random suffix. No check ever creates a page file's name.
3. `identity.accounts.update { listed: false }` comes before anything else, so the account never enters a list and its page is `noindex`.
4. Kept, never deleted, as every run account is; no real email; no shared page touched.

Rejected: **the sample pages for the purge test** (shared things are only read); **a key-held test route** (keys never make these calls); **the engine's shared sign-in** (`signedInState`): it may make 3 accounts a day, so two tests and their retries would run out.

## 7. Production before launch (part 5)

1. Both page routes call `notFound()` first when `identityEnabled()` is false, before reading the address or anything else, and their `generateMetadata` answers `{}` without reading. Production has no pages until launch, and its empty database is never asked.
2. The calls are unreachable there (6.2, rule 6).
3. The rewrite (3.3) runs everywhere, so production's other unknown addresses keep the prebuilt page; username-shaped ones get the error-shell 404.
4. `production_build.py`'s rule (the home page is the holding page until launch) is untouched: P1.4 doesn't change `/`.
5. At launch, `identityEnabled()` changes in the launch's own change, as social's switch (D14) and the sandbox's do.
6. The checks: T17, T19 and T21 skip on production (`test.skip(process.env.SCREEN_CHECK_ENVIRONMENT === 'production', …)`, as the house's journeys do). T18's entries carry `absentOn: ['production']`, so production's run of `journeys/pages.spec.ts` expects each to answer 404, and `identityChecks` join the Screen check only off production, as `elementChecks` do.

Rejected: **a production-only rewrite of every username-shaped address:** to spare `/docs/<guide>` and `/api/v1` it must list the site's top-level folders, all to save a few function calls before launch.

## 8. Speed and size (part 6)

1. Budget: `standard` (2.5 s, 200 ms, 0.1, 200 KB of code, 500 KB in all) for every identity page. Budgets never move.
2. The Speed check measures `/pim` (all eight elements, the heaviest of the founder's), `/roundabout_radio/repairs` (a link page), `/nobody` (the 404 a mistyped name gets) and `/elements_250` (the largest page the database allows). `/roundabout_radio` is screen-checked only.
3. Inline CSS: 37.2 KB raw, 6.3 KB gzip for all eight plus the host sheet (fact 11), carried about twice (head and flight data), so about 13 KB compressed at most: inside elements.md rule 9.2's 45 KB raw, far under 500 KB. `elements_250` carries the same nine sheets once each (elements.md rule 9.1): styles don't grow with copies; markup and flight data do.
4. Layout shift: the moon's facts and the blog's count fill in after hydration, so on every link of the page files the blog list and the moon come after every other element, and when one fills in, only those two kinds can move (T12), `elements_250` included. Users' pages in P2 need the kit fix that reserves the space (elements.md open question 3).
5. **At scale, measured now** (elements.md rule 9.2 and open question 9): `elements_250` shows what 250 elements cost in styling (`all: revert` across every host), layout, hydration and bytes, on every pull request that touches the website, from P1.4b on. It is seeded like the other two (5.4, rule 5), so it is on staging before P1.4b's preview reads it.
6. **Stop and hand back:** if any identity page's median misses the standard budget (busy time over 200 ms is the likeliest, for the error-shell 404 or `elements_250`), P1.4b stops and the expert takes it; never move the budget. The fixes the expert would weigh first:
   - `content-visibility: auto` with `contain-intrinsic-size: auto <height>` on each `.hz-slot`, which keeps the HTML whole and skips styling and layout below the screen (data-model 4.13's "drawing below-the-screen elements later"; section 13, change 10);
   - for bytes, rule 9.2's versioned `<link precedence="ik">` files;
   - for `all: revert`'s style work, scoping the site's global CSS away from hosts (elements.md open question 9).

   **Taken in P1.4b ([pages-speed.md](pages-speed.md)):** `elements_250` missed. It now draws its slots below the screen later, inside a room that cuts nothing, and measured locally its busy time fell from 488 ms to between 128 and 149 ms. `/nobody` was within noise, so nothing changed there. The Screen check and the Speed check's contrast runs draw every slot before they look.
7. Tooling: Lighthouse ran here only on a bare lab app (fact 8); the website itself needs staging's keys, which a cloud session doesn't have. The real numbers come from the Speed check on P1.4b's preview.
8. A cold first visit renders on the server (one read, one render, perhaps a cold function), and Vercel collapses waiting visitors into one render. The Speed check's first measured run of an identity page may be that cold render: the median decides, and a single-run warning is recorded as CLAUDE.md says.

## 9. Edge cases

| # | Case | What must happen |
|---|---|---|
| 1 | `/Pim`, `/Roundabout_Radio/Repairs` | 308 to the lower-case address, before any read, with exactly one `location` at the edge (T21; else 3.1, rule 9) |
| 2 | `/this-page-does-not-exist`, `/wp-login.php`, `/.env`, `/ab`, `/a__b`, `/.git/config` | The site's prebuilt "Page not found": no function, no read, no cache entry |
| 3 | `/pim/Bad_Link` (a link that can't be a slug) | 404 from the page without a read, 60 s, tagged with `pim` |
| 4 | A reserved name (`/nobody`, `/api`) | 404 (`no_name`), 60 s, tagged with the name |
| 5 | A held name with an account (data-model 8) | 307 to the new name (and link), tagged with both names, 60 s |
| 6 | A hold that has ended (data-model 9) | 404 |
| 7 | An unpublished page (data-model 34) | The same 404 as any missing page (section 13, change 3) |
| 8 | Every element hidden (data-model 33) | 200, the name alone |
| 9 | An element version the code doesn't have | Skipped for visitors, logged |
| 10 | Settings the renderer's re-check refuses | Skipped and logged, never an error page |
| 11 | The database fails during a render | 500, not cached; on a background refresh the old copy stays |
| 12 | The database fails during a write | 503, and no purge |
| 13 | The purge fails three times (data-model 48) | The call succeeds with `publicPage: 'within_an_hour'`; the 5-second purge still runs; every copy ends within the hour |
| 14 | A render that read before the commit stores its copy after the first purge (data-model 49) | The 5-second purge clears it: the read takes at most 3 s, leaving 2 s to draw and store |
| 15 | Two publishes at once | The page's lock orders them; the second gets 409 `stale_draft` or publishes after; each success purges |
| 16 | A replayed request ID | The stored answer; the purge runs again |
| 17 | A write made on a preview (data-model 53) | Clears that environment's copies; staging's copies of a run's page end within the hour; the sample pages are written only by the seed |
| 18 | The run's username is taken | One new random suffix; a second clash fails the test. Each try has its own sign-in, so a retry never meets the 3-a-day limit |
| 19 | Production | Every identity page answers 404 before a read; the calls answer "No such call"; the checks skip their writes |
| 20 | An 80-character display name with no space | Wraps (`overflow-wrap: anywhere`); nothing scrolls sideways |
| 21 | Text at 200% | `.hz-page` sets `font-size: 1rem` right after `all: initial`, so the heading, the links and the rem-based spacing grow with the reader's text size (fact 15); T18 measures it |
| 22 | A phone in dark mode | The frame stays light, like the elements |
| 23 | `/pim?x=1` | The same page: the page never reads the query |
| 24 | `/pim/` | Next's own 308 to `/pim` |
| 25 | A sample page's name is taken or held on staging | The step names it; nothing of that page is written. It fails the job only when a seed file changed since `origin/staging` (or that is unknown); otherwise a warning, and staging deploys |
| 26 | The seed fails halfway through a page | That page's transaction rolls back; its live version is unchanged |
| 27 | Someone deletes a sample page on staging | The next Staging run (or one started by hand) seeds it again (5.2, rule 2); but its name is held for 30 days, so the seed fails with `HZI01` ("taken or held on staging") until the held name is cleared by hand in staging's `identity.usernames` (5.2, rule 5); then a warning, and staging deploys |
| 28 | A new sub-address `app/[username]/<word>` | Only with a word in `reservedSlugs` (T8) |
| 29 | A page file added within a day of the seed's first three accounts | `create_account` refuses `per_day` (3 a day per sign-in); the step names it; a run the next day seeds it |
| 30 | `/pim.json` before P1.5 | The site's prebuilt "Page not found"; P1.5 routes its dotted forms (3.3, rule 6) |
| 31 | The edge repeats `location` on a 308 | T21 fails; the proxy fallback for capitals (3.1, rule 9) |
| 32 | `elements_250` misses the budget | P1.4b stops for the expert (8.6); the budget doesn't move |
| 33 | A check's "taken name" test | It takes its own new `run_` name twice, never a page file's name, so a preview run can't take `pim` before the seed does |

## 10. The tests that must exist (part 7)

| ID | File | What it proves |
|---|---|---|
| T1 | `product/packages/core/src/name-shapes.test.ts` | `isUsernameShape` and `isLinkShape` equal the database's `usernames_shape` and `links_slug_shape` (read from the migration's text) on 40 samples each |
| T2 | `product/web/lib/identity/page.test.ts` | `parseAddress`: as it is, recase (ASCII capitals only, both parts), bad (non-ASCII, spaces, 31 characters, `__`, a bad link, a recase-able name with a bad link); it never touches the database |
| T3 | `product/web/lib/identity/model.test.ts` | From `public_page` answers: the title on the root and on other links; `noindex` for an unlisted account, an unclaimed one and an unlisted link, and not when all are listed and claimed; `description: null` for a found page; tags and life for a page (3600), a redirect (both names, 60) and a missing page (60); the redirect's target with and without a link |
| T4 | `product/web/lib/identity/frame.test.tsx` | One `h1`, the display name; elements in order, each in an `.hz-slot`; an unknown element and bad settings skipped; nothing drawn → the `h1` alone; views only with two or more, plain `<a>`, the root labelled with the display name, `aria-current` on the current; every selector of the frame's sheet is a `.hz-` class or a child chain from one; `.hz-page` sets `font-size: 1rem` and `text-size-adjust: 100%` right after `all: initial`, and the sheet sets no `font-family` |
| T5 | `product/web/lib/identity/purge.test.ts` | Tags from a purge; none → `unchanged` and no call; two failures then success → `updated` after waits of 200 and 1,000 ms; three failures → `within_an_hour`; the second purge once, `SECOND_PURGE_MS` (5,000 ms) later, in `waitUntil`, never retried; `SECOND_PURGE_MS >= PAGE_READ_TIMEOUT_MS + 2000`; off Vercel, `revalidateTag(tag, { expire: 0 })` for each |
| T6 | `product/web/lib/routing/rewrites.test.ts` | Matched through Next's own code, never a hand-made RegExp: `getPathMatch` with the options `next start`'s router passes, and the regex `buildCustomRoute('rewrite', …)` writes to the routes manifest Vercel reads (fact 13). Every username-shaped segment, in any letter case, with or without a trailing slash, is left alone; every other one (a dot, a hyphen, `__`, 2 or 31 characters, `%`) goes to `NO_SUCH_PAGE`, alone and before a link, with or without a trailing slash; `_next` and `_vercel` never, in any case; `next.config.ts` uses them and sets `expireTime: 3600` |
| T7 | `product/web/lib/routing/no-such-page.test.ts` | Replaces `proxy.test.ts`'s "the address with no page" with a stricter rule: `NO_SUCH_PAGE` matches no route of `app/` (walking dynamic, catch-all and optional segments, groups, private and parallel folders), starts with `_` and isn't `_next`; the proxy hands strangers exactly it. It can fail: given synthetic trees holding `[a]/[b]/[c]/page.tsx`, `[...x]/page.tsx`, `[[...x]]/page.tsx` or `_/no-such/page/page.tsx`, the walker reports each |
| T8 | `product/web/lib/reserved-routes.test.ts` (added to) | Every folder under `app/[username]/` but `[link]` is a word in `reservedSlugs`; no dynamic route sits under a top-level folder that isn't username-shaped |
| T9 | `product/web/lib/identity/static.test.ts` | The identity routes and `lib/identity/` never import `next/headers` nor name `searchParams`, `cookies`, `connection` or `draftMode`; both routes export `revalidate = 3600` and an empty `generateStaticParams`; `unstable_cache` appears only in `tagPage` |
| T10 | `product/packages/api/src/identity/contract.test.ts` | Every `identity.*` call is POST, `beta`, `mcp: false` and personal; every write needs `requestId`; every call has an example that parses; `displayName` counts code points (80 emoji pass, 81 fail, an 81-letter name fails); `add`'s `kind` is exactly `for_you` or `for_visitors`, so `with_visitors` is a 400 |
| T11 | `product/web/lib/identity/errors.test.ts` | Each refusal in 6.2, rule 3, gives its declared error: `HZC01` → 409 `request_reused` and `HZI10` → 422 with its detail included |
| T12 | `product/web/scripts/pages/pages.test.ts` | Each page file: a username-shaped name that isn't reserved and doesn't start with `run_`; a display name of at most 80 characters and a link title of at most 60, each on one line by the database's whole `one_line` rule (a zero-width character is refused, an emoji counts as one character); the root link first and once, exactly `{ slug: null, title: null, listed: true }` with its elements; other slugs that fit and aren't reserved; every element's settings pass `checkSettings`; kinds its record allows, never `with_visitors`; every element placed; only `example.com`, `example.org` and `@example.com` addresses, no `tel:`; `pim` holds all eight elements; the blog list and the moon after every other element on every link; `elements_250` is unlisted, with exactly 250 elements on its one link, each a copy of one of `pim`'s, and its settings total under 512 KB (`jsonbTextBytes`); `usernames.txt` lists exactly the files' three names |
| T13 | `product/web/scripts/seed/plan.test.ts` | The seed refuses, before connecting, keys that aren't staging's and a `DATABASE_URL` whose user isn't `postgres.<staging's project ID>` or whose host isn't Supabase's pooler; it plans a file's calls in section 5.3's order and never touches the root link |
| T14 | `infra/supabase/tests/identity/seed_pages.test.ts` (Database check) | The seed's `core.ts` on a fresh database: the three files publish and `public_page` finds every link with the files' elements in order; a second run rebuilds and republishes, `elements_250` included at the limit; a file whose name another account holds fails without writing; a copy of `pim` with one element hidden publishes with that element left out of `public_page` and the others in order |
| T15 | `.github/scripts/test_seed_pages.py` (Quick checks) | The step seeds on a run started by hand, a missing or non-ancestor `origin/staging`, a seed file changed since it (read from real git, a change two merges back that no run processed included), or a missing page, and not otherwise; a failed seed fails the job when a seed file changed since `origin/staging` or that base is unknown, and otherwise writes a warning to the job summary and exits 0; outside values reach it only through `env:` (`test_public_repo.py` still passes); the install before "Staging's keys" holds `@hrizzup/web...`; and, asked in a dry run (`turbo run test:db --dry=json`, in a temporary worktree as `test_tests_follow_packages.py` asks Turborepo), a change to a page file or to the seed moves the database tests' hash |
| T16 | `product/web/lib/identity/calls.test.ts` | Each call's order (session, limits, checks, transaction, purge); `unknown_element`, `kind_not_allowed` and settings problems refused before the database; the limit keys `identity-write:<user id>` and `identity-publish:<user id>` at 120 and 10 a minute, never an ID from the request, failing open; `isReachable` leaves out `identity.*` on production |
| T17 | `product/web/e2e/journeys/identity-api.spec.ts` (P1.4a; Chromium; skipped on production) | On the preview, each test from its own fresh sign-in (6.3): the five calls answer as the contract says; a taken name, the test's own new name created a second time with a new `requestId` (409 `username_taken`), never a page file's name; a reserved name, `nobody` (422 `username_reserved`); `with_visitors` (400); an unknown element (422 `unknown_element`); a stale revision (409 `stale_draft`); a request ID reused for another request (409 `request_reused`); signed out (401) |
| T18 | `product/web/e2e/pages/identity.ts`, joined into `e2e/pages.ts`, with `identityChecks` for the Screen check; `screens.spec.ts` and `e2e/pages.test.ts` (added to) | In `pages.ts`, each with `absentOn: ['production']`: `/pim`, `/roundabout_radio/repairs`, `/nobody` (404) and `/elements_250`, which also sets a new optional `Page` field, `screenshot: false`: its fit is checked at every view in both engines, and only the founder's full-page pictures are skipped, since it is taller than WebKit's 32,767-pixel limit (fact 16); `pages.test.ts` allows the field on that page only. Screen only, and only off production: `/roundabout_radio`. Each fits at every width in both engines, turned sideways and at 200% text, checked once its behaviours are ready, as the element pages are (`behavioursReady`); one visible `h1`; a title with "Hrizzup"; no console problem; at every view, `.hz-page`'s computed font size equals the root's and the `h1`'s is twice it, so at 200% the heading grows (fact 15); the standard budget |
| T19 | `product/web/e2e/journeys/identity-pages.spec.ts` (P1.4b; Chromium; skipped on production; the edge parts skipped off Vercel) | Section 12's purge test, from its own fresh sign-in; a for-you element and a hidden one never reach the page's HTML (neither their text nor their IDs); the run's unlisted page's HTML holds a `<meta name="robots">` with `noindex`, and `/pim`'s holds none (every preview answer already sends `X-Robots-Tag`, so only the HTML tells); `/pim/no-such-view` and `/nobody` answer 404 with Next's `noindex` meta; `/this-page-does-not-exist` answers the server-built page; a page reaches the browser with `max-age=0` and no `s-maxage` |
| T20 | `journeys/social-console-pages.spec.ts` and `journeys/pages.spec.ts`, kept, the hand-over address read from `NO_SUCH_PAGE` | Strangers still get the console's "not found" byte for byte as an unknown address, built on the server |
| T21 | `product/web/e2e/journeys/identity-routes.spec.ts` (P1.4b; skipped on production; the `location` count and cache headers only on Vercel, since `next start` repeats `location` on a MISS) | A random capitalization of `roundabout_radio`, new each try and with at least one capital, read twice without following redirects: 308 with exactly one `location` value, `/roundabout_radio`, on the first read (`x-vercel-cache: MISS`) and on the second (`HIT`). In each engine, a browser opening another such capitalization lands on `/roundabout_radio` with 200. Every top-level entry of `app/` that isn't username-shaped, found at test time (today `llms.txt`, `llms-full.txt`, `skill.md` and `sign-in-test`, and the files `robots.ts` and `icon.svg` make, `/robots.txt` and `/icon.svg`: at least these six, so an empty walk fails; a top-level file it can't map fails until it is added), answers 200 with a body unlike the "Page not found" page's |
| T22 to T26 | [pages-speed.md](pages-speed.md), section 8 (T22 is added to T4; T25 to T18) | The speed fix: the slot's room and drawing later (T22); no `position: fixed` in any element (T23); no element's ink cut by its slot (T24); the first screen drawn and the room taking no click, then the Screen check seeing every slot (T25); the Speed check's contrast runs seeing every slot while its performance runs measure the page as served (T26) |

## 11. Pull requests (part 8)

| | P1.4a, "Identity's write calls, and the sample pages on staging" | P1.4b, "Pages at hrizzup.com/username" |
|---|---|---|
| Holds | `@hrizzup/core`'s name shapes (T1); the `identity` area of `@hrizzup/api` and `openapi.json`; `lib/identity/` calls, errors, limits, purge, `nameTag` and `acctTag`; `identityEnabled` and `isReachable`; `scripts/seed-pages.ts`, `scripts/seed/`, `scripts/pages/` (three files); `.github/scripts/seed_pages.py`, step 2d and the install before the keys; the root `turbo.json`'s `test:db` inputs, which gain `$TURBO_ROOT$/product/web/scripts/{seed,pages}/**` and `$TURBO_ROOT$/product/web/scripts/seed-pages.ts`, so a page-file change can't get a Remote Cache pass for T14; T5, T10 to T17 | The two routes; `lib/identity/` page, model, frame and `tagPage`; `lib/routing/`; `next.config.ts` (`expireTime`, rewrites); `proxy.ts`; `e2e/pages/identity.ts`, and `Page.screenshot` in `pages.ts` and `screens.spec.ts`; T2 to T4, T6 to T9, T18 to T21 |
| Done-test | The five calls answer on the preview as the contract says (T17); after merging, Staging's step 2d publishes `pim`, `roundabout_radio` and `elements_250`, and its read-back finds every link | TRACKER's: the personal page and the business page are live on staging and fit every screen (T18 on the preview, then both staging addresses answer 200); a publish and a hide each clear the page at once (T19); every identity page, `elements_250` included, inside the standard budget, else P1.4b stops for the expert (8.6); unknown addresses and the console's strangers still get the server-built "Page not found", and the site's own files still answer (T20, T21) |
| Size | `[risky]`: new public write calls over people's pages, and a workflow that writes to staging | `[risky]`: routing the console's admin gate relies on, and public pages under privacy rules (nothing of members, `noindex`, shared caches) |
| Checks | All (it changes `.github/` and the root `turbo.json`) | All the website's; the Database check as usual |

P1.4b starts from a `main` where P1.4a has merged and its Staging run is green. TRACKER keeps P1.4 as one task: P1.4a's pull request links it as part 1 of 2, and P1.4b's closes it. The root `turbo.json`'s `test:db` inputs touch neither part through `affected.py`: it reads the root's inputs only for tasks a part has a script for, and neither has `test:db`; the files are the website's own anyway.

## 12. What only a preview proves

The lab (facts 3 to 9 and 13 to 15) proves Next's own side. These need Vercel:

1. The tags reach Vercel's copy of an ISR page, and `dangerouslyDeleteByTag` sent from the API's function clears it at once, for a cached 404 and for a cached page (T19).
2. The edge keeps the page (`x-vercel-cache: HIT`), and the browser is told to ask again every time (T19).
3. Vercel's routing applies the rewrite as `next start` does, leaves the site's own files alone, and the proxy's three-part hand-over still gives strangers the byte-identical "not found" (T20, T21).
4. A cached 308 carries one `location` (T21; fact 3's repeat is `next start`'s).
5. The speed of the pages, the error-shell 404 and `elements_250`, on GitHub's runner.

**The purge test** (T19, Chromium only: the edge is the same for every engine, and one run page a run is enough), from the test's own fresh sign-in (6.3). Page reads go through a signed-out request context (no browser cache; the bypass cookie only), one at a time: each is sent 250 ms after the one before was sent, or as soon as that one has answered if it took longer. **At once**, after a write call that answers `updated`:
- reads may still show the old content until the purge reaches the edge (Vercel: about 300 ms); no rule applies to them;
- the first read showing the new content must have been sent within 1,500 ms of the call's answer, and must say `x-vercel-cache: MISS`: a render after a delete, not a kept copy or one refreshed in the background;
- every later read until 6,000 ms after the call's answer (past the second purge, at 5 seconds) shows the new content too.

Each first new read's delay goes into the test's output.

1. Make the run's business account (6.3), unlisted.
2. Read `/<name>` until it answers 404 with `x-vercel-cache: HIT` (at most 10 reads, 500 ms apart): the 404 is cached.
3. Add element A (`content/about-me-card` 1, `for_visitors`, its defaults with `name` set to `A-<hex>`) and element C (`widgets/moon-phase` 1, `for_you`, `title` set to `C-<hex>`); publish: `publicPage` is `updated`.
4. At once: 200 with `A-<hex>`, without `C-<hex>` or C's ID, and with a `<meta name="robots">` holding `noindex`.
5. Read until `HIT`, as in 2: the page is cached.
6. Add element B (`content/about-me-card` 1, `name` `B-<hex>`); publish: `updated`. At once: A and B.
7. Hide A: `updated`. At once: B, without `A-<hex>` or A's ID.

Not proved in P1.4: a held name's 307 at the edge (it needs the rename call, P2; T3 and fact 3 cover it until then, and it shares the 308's code path, which T21 checks), and the one-hour expiry (time).

## 13. Changes to earlier designs

1. **data-model.md section 8, where the seed runs:** a Staging workflow step (5.1), still runnable on the Mac.
2. **data-model.md section 8, `no_name` and `no_link` "answer 404 pages, cached at the edge for 60 seconds and tagged with the name":** an address that can't be a username gets the site's prebuilt page instead, uncached and untagged. Such an address never becomes a page, so there is nothing to purge, and R2 measured what the error shell costs. Names that fit, and their bad links, keep the rule.
3. **data-model.md edge case 34, "a 404 that says it isn't published yet":** the same 404 as any missing page. `notFound()` can't hand its reason to the page that draws it, and saying so would tell strangers the account exists; owners see their page's state in the builder (P2.1). Open question 2.
4. **data-model.md section 8, `identity-publish:<account id>`:** keyed by the signed-in user instead (6.2, rule 5). The account behind a page is known only after a read, and the limit comes before any read; the page ID the request names, which an earlier draft of this design used, would let anyone signed in spend another page's limit. A user's publishes therefore share 10 a minute across every account they run, which suits what the limit protects: Vercel's purge budget is the team's, and one user is who could exhaust it.
5. **data-model.md section 8, the members' view in P1.4:** moves to P2.1, the builder's preview, since it needs a screen from the design chat and nothing in P1.4's done-test uses it. P1.4 keeps its rule by drawing only `public_page` (T19). Open question 3.
6. **data-model.md section 4.12, "Hobby's 50 a second":** the team is on Pro: 200 a second per team.
7. **R2's `NO_SUCH_PAGE` ([#93](https://github.com/Zugzwang-world/hrizzup/pull/93)), "a private folder, which App Router never routes":** with `app/[username]`, App Router routes any single part, a leading `_` included, so the address becomes three parts (3.3, rule 1) and its test checks the stronger property (T7).
8. **data-model.md sections 4.12 and 8, the second purge "about 2 seconds later":** 5 seconds (3.2, rule 5), so it comes after any render that read before the commit has stored its copy: the page read may take 3 seconds.
9. **data-model.md section 4.12, the server data cache, "Nothing in P1":** `tagPage`'s one `unstable_cache` entry is a server data-cache entry. It holds only `true`, never data, exists only to carry the page's tags and life into Next's ISR entry (fact 4), and carries the same tags, so the same purge clears it.
10. **data-model.md section 4.13, "P1.4 drawing below-the-screen elements later":** not built unless a page needs it. P1.4 measures the largest page first (`elements_250`, 8.5); drawing later is the first fix the expert would weigh if it misses the budget (8.6). It missed, so drawing later is built (change 13).
11. **Built in P1.4a, where the code and the design differed (one line each):** `PAGE_READ_TIMEOUT_MS` lives in `lib/identity/timing.ts`, not in P1.4b's `page.ts` (T5 needs it now; P1.4b re-exports it). Identity's calls carry the OpenAPI tag `identity`, not `personal`, so the file never says an API key works on them, and the docs print "Made signed in on the website or in the app, never with a key" for them (`keyNote`). `create` and `add` answer 201, the other three 200 (the house's convention). The seed publishes at the draft revision read from `identity.draft` after its last change, not "the last answer's": `set_shown`'s answer carries none. `seedPages` logs only the pages it published and throws one `SeedFailed` naming each page that failed. T17 is skipped on staging as well as production: its firewall lets only browsers write, so the check runs on previews, as the social journeys do. `infra/supabase/test_scheduled_jobs.py` now expects step 2d between 2c and 3 (2c is still right after the migration checks). T14 deletes the names its accounts leave held, so a local database that isn't rebuilt can run it again. **Changed after the review:** step 2d compares with `origin/staging`, not the push's `github.event.before`, so a seed-file change from a cancelled or failed run is never missed (5.2, rule 2); a link title is held to the database's 60 characters on one line, and a display name to the database's whole one-line rule (`check.ts` uses the contract's `textOk`); the seed's name message says "taken or held" (5.2, rule 5).
12. **Built in P1.4b, where the code and the design differed (one line each):** T4's file is `frame.test.ts`, not `.test.tsx` (the website's Vitest runs only `*.test.ts`; it draws with `createElement`). The two routes share `lib/identity/serve.tsx` (`servePage`, `serveMetadata`), whose order is held by a test of its own, `serve.test.ts`. `tagPage` is in `lib/identity/tags.ts`, with the two lives as `PAGE_LIFE_SECONDS` and `MISSING_LIFE_SECONDS`. T9 walks the routes' whole import graph (the website's files and the workspace packages' source), not only the folders; a `URL`'s own `searchParams` is allowed outside the routes and `lib/identity/`. T7's walker reads a private folder `_x` as a segment with its own name, stricter than App Router (so a folder `_` holding `no-such/page` fails). Next.js sends `x-next-cache-tags` only in its minimal mode (`NEXT_PRIVATE_MINIMAL_MODE=1`, which Vercel runs), not from a plain `next start`. T19 is `@api-only` (it reads only through request contexts, so it runs once in Chromium) and is skipped on staging as well as production, as T17 is. T21 has a third test, of unknown addresses getting the prebuilt page (section 12, item 3). `Page.screenshot` is typed `false` only.
13. **The speed fix, P1.4b ([pages-speed.md](pages-speed.md), section 9):** change 10 is reversed, because `elements_250` needed drawing later. Four other things change:
    - the frame's sheet is `hz:frame@2`, with the slot's room and `pointer-events: none` (section 4, rule 2), and lives in `frame-sheet.ts`;
    - elements.md section 9 gains rule 5 (ink within 1.5rem of the host, no `position: fixed`), and its open question 9's first watch item is settled;
    - the Screen check and the Speed check's contrast runs draw every slot before they look, and the Speed check adds a whole-page light contrast run on pages that draw later;
    - the Speed check starts its browser with `--disable-field-trial-config`.

## 14. Open questions, each with a recommendation

1. **The page around the elements** (design chat): column width, spacing, how narrow elements align, the name heading and its font (the browser's default for now), the views list, whether a Hrizzup mark appears, the browser bar's colour (the site's `themeColor` still applies) and dark mode. Recommend the design chat settles them with the layout vocabulary; P1.4's placeholder blocks nothing (section 15).
2. **Should an unpublished page say so to visitors?** Recommend no: every missing page says "Page not found", which reveals nothing; owners see their page's state in the builder.
3. **The members' view moves to P2.1** (Product chat). Recommend yes (section 13, change 5).
4. **Container queries** (elements.md open question 4): recommend section 4's path, at the first side-by-side layout.
5. **A firewall rate limit for identity addresses** before launch (each miss is a render). Recommend adding it to the pre-launch checklist; `infra/vercel/firewall.json` covers production too, so it goes through the release pipeline.
6. **`elements_250` stays in the Speed check after P1.4,** so every later change to the frame, the renderer or an element is measured on the largest page anyone can publish. It costs one more Lighthouse page, and one more page in the Screen check, on each pull request that touches the website. Recommend yes.
7. **Run pages and run sign-ins accumulate on staging** (each preview test's tries make their own, unlisted). Recommend keeping them, as every run account is kept, with a staging tidy only if the numbers ever matter.

## 15. For the founder

- **The page frame, for the design chat.** When P1.4a merges, the sample pages appear on staging with made-up content: `/pim` (a person) and `/roundabout_radio` (a business, with a "Repairs" view), plus `/elements_250`, an unlisted test page of 250 elements that the speed check measures. Around the elements the pages are plain on purpose: the browser's default heading and font, and placeholder spacing chosen only so they fit every screen. Recommend bringing your references for the page frame (column width, spacing, how narrow elements line up, the name heading and its font, the list of views, a Hrizzup mark or none, dark mode) to the design chat. Nothing in P1.4 waits for it.

## 16. Advisor

Advisor: not available in this cloud session; not consulted, for the first design or this revision.

Advisor, for the speed fix ([pages-speed.md](pages-speed.md)): not available in this cloud session; not consulted.
