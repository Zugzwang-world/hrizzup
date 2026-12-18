# indie-kit tools

Plain Node scripts (Node 22, built-ins only; `shots.cjs` also uses the globally installed Playwright).
Run them from the repository root, `/home/user/indie-kit`.

## The usual order

```
node tools/validate.mjs --all          # 1. check every component against SPEC.md
node tools/shots.cjs --all             # 2. screenshots + browser checks (preview.jpg, logs/shots.json)
node tools/build-index.mjs             # 3. index.json, INDEX.md and the research catalogue files
node tools/enrich.mjs                  # 4. write "seen on" into common-pattern components
node tools/build-index.mjs             # 5. again, so index.json carries the enriched data
node tools/build-gallery.mjs           # 6. gallery/ and dist/indie-kit-gallery.html
```

## What each tool does

**validate.mjs** - checks folders against SPEC.md: required files, meta.json fields and values,
index.html structure and markers, no `http` outside the SVG/XML namespaces, CSS selectors all
prefixed `.ik-`, `--ik-` tokens, `ik-` keyframes, no `@import`, a reduced-motion answer for any
motion, a safe IIFE in script.js, README headings and no stray files. Errors fail; warnings
(size over 150 KB, few tokens, meta.tokens missing from the CSS, unknown pattern key, odd
aesthetics) do not. `--all` or ids; `--json <file>`; `--quiet` shows only failing components.
Exit code 1 when anything has an error.

**shots.cjs** - opens each demo in headless Chromium at 900x600, blocks and records any request that
is not `file:`/`data:`/`blob:`, collects page and console errors, saves `preview.jpg`
(JPEG, quality 72), then checks for sideways scrolling at 360px. A screenshot under ~6 KB is
flagged `blank`. One browser, a pool of pages (`--concurrency 4`), 10 s per page. Options:
`--only-missing` (skip components whose preview is newer than their sources), `--no-preview`.
Results: `logs/shots.json`.

**build-index.mjs** - reads every `components/*/*/meta.json` and `catalog/sites/*.json` (broken JSON is
skipped and reported) and writes `index.json`, `INDEX.md`, `catalog/patterns.json`,
`catalog/new-patterns.json` (the `new:` patterns only), `catalog/SOURCES.md` and
`catalog/by-category/<category>.json` (observations grouped by pattern, for builders).
Each component in index.json carries `seen_on`: up to 6 research observations of its pattern,
standout ones first, one per site.

**enrich.mjs** - for components with `"provenance": "common-pattern"` only: writes `seen_on` into
meta.json and rewrites the body of the README's "## Seen on" section. Idempotent; `--dry-run`
shows the count without writing. Observed components are never touched.

**build-gallery.mjs** - writes `gallery/index.html` + `gallery/data.js` (browse the folder on disk:
preview images, live demo in the detail view, links to files) and
`dist/indie-kit-gallery.html` (one self-contained file to share: every demo inlined, live
thumbnails in sandboxed iframes, at most ~16 alive at once, README, tokens, sources and
copy buttons for the HTML snippet, CSS and JS). The page's own CSS and script are in
`tools/gallery-src/`.

**lib.mjs** - shared helpers for the `.mjs` tools (taxonomy, research loading, `seen_on`).
