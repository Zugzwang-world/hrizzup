# indie-kit tools

Plain scripts, run from the `indie-kit` folder. The `.mjs` tools are
Node 22 with built-ins only and share helpers in `lib.mjs`. The `.cjs` tools also use the
globally installed Playwright and its Chromium. The `.py` tools are Python 3, standard
library only. The `.sh` wrappers need bash and `flock`.

## Full rebuild, in order

```
node tools/validate.mjs --all          # 1. check every component against SPEC.md
node tools/shots.cjs --all             # 2. screenshots + browser checks (preview.jpg, logs/shots.json)
node tools/build-index.mjs             # 3. index.json, INDEX.md and the research catalogue files
node tools/enrich.mjs                  # 4. write "seen on" into common-pattern components
node tools/build-index.mjs             # 5. again, so index.json carries the enriched data
node tools/build-facets.mjs            # 6. after build-index, always: facets and taxonomy into index.json, catalog/facets.json, catalog/TAXONOMY.md
node tools/build-sites.mjs             # 7. catalog/SITES.md and catalog/recipes.json
node tools/build-gallery.mjs           # 8. gallery/ and dist/indie-kit-gallery.html
node tools/build-artifact.mjs          # 9. the hosted gallery in dist/artifact/
```

build-index.mjs writes index.json afresh, without facets, so build-facets.mjs runs after every
build-index run.

## Checking components

**validate.mjs** - checks folders against SPEC.md: required files, meta.json fields and values,
index.html structure and markers, no `http` outside the SVG/XML namespaces, CSS selectors all
prefixed `.ik-`, `--ik-` tokens, `ik-` keyframes, no `@import`, a reduced-motion answer for any
motion, a safe IIFE in script.js, README headings and no stray files. Errors fail; warnings
(size over 150 KB, few tokens, meta.tokens missing from the CSS, unknown pattern key, odd
aesthetics) do not. `--all` or ids; `--json <file>`; `--quiet` shows only failing components.
Exit code 1 when anything has an error.

**shots.cjs** - opens each demo in headless Chromium at 900x600, blocks and records any request
that is not `file:`/`data:`/`blob:`, collects page and console errors, saves `preview.jpg`
(JPEG, quality 72), then checks for sideways scrolling at 360px. A screenshot under ~6 KB is
flagged `blank`. One browser, a pool of pages (`--concurrency 4`), 10 s per page. Options:
`--only-missing` (skip components whose preview is newer than their sources), `--no-preview`.
Results: `logs/shots.json`.

**shots-queued.sh** - runs `shots.cjs` for the given ids with `--concurrency 2`, letting at most
4 browser-starting copies run at once across every agent on the machine (lock files in `/tmp`).
Builders use this instead of calling `shots.cjs` directly.

**smoke.cjs** - a cheap "does it actually work" pass: opens each demo, clicks its controls,
types in its fields, presses a few keys, moves the pointer, and reports any page error,
console error or blocking dialog. One line per component; exit code 1 if any had problems.
Ids or `--all`.

**smoke-queued.sh** - runs `smoke.cjs` under the same 4-at-once lock as `shots-queued.sh`.

## Sheets for reviewers

**contact-sheet.cjs** - `node tools/contact-sheet.cjs <out.jpg> <ids...>`: puts the given
components' `preview.jpg` files on one labelled sheet, 3 per row, so a reviewer can look at
many demos in one picture.

**phone-sheet.cjs** - `node tools/phone-sheet.cjs <out.jpg> <ids...>` (up to 10 reads best):
opens each demo at phone size (360x740) and puts the screenshots on one labelled sheet,
5 per row, to judge phone layouts at a glance.

**phone-queued.sh** - runs `phone-sheet.cjs` letting at most 4 copies run at once across every
agent on the machine. Usage: `phone-queued.sh <out.jpg> <ids...>`.

## Indexes and catalogue

**build-index.mjs** - reads every `components/*/*/meta.json` and `catalog/sites/*.json` (broken
JSON is skipped and reported) and writes `index.json`, `INDEX.md`, `catalog/patterns.json`,
`catalog/new-patterns.json` (the `new:` patterns only), `catalog/SOURCES.md` and
`catalog/by-category/<category>.json` (observations grouped by pattern, for builders).
Each component in index.json carries `seen_on`: up to 6 research observations of its pattern,
standout ones first, one per site.

**check-facets.mjs** - checks the facet files (`catalog/facets/*.json`) against the vocabulary
in `FACETS.md` and the component folders on disk: a `subcategory` from the category's own list,
known values for role, era, palette, size, interactivity and motion, 1 to 3 moods, `sound` true
or false, a `use_when` of 20 to 180 characters, at most 4 `pairs_with` ids that exist, no unknown
keys and no id in two files. With no arguments it checks every file and reports coverage; with
file arguments only those files; `--missing <category|all>` prints the ids that have no record.
Exit code 1 on any error. It exports `VOCAB`, `idsOnDisk` and `checkFacets` for other tools.

**build-facets.mjs** - merges the facet records into the library; run it after build-index.mjs.
It runs the same check, prints the errors and leaves out every record that has one; a missing
category, a missing record or a file that is not valid JSON never stops it. It writes
`catalog/facets.json` (`{generated, vocabulary, taxonomy, items}`, ids sorted), adds a `facets`
object to each index.json entry that has a valid record, removes a stale one, sets the top-level
`taxonomy` (`{category: {slug: description}}`) and writes `catalog/TAXONOMY.md` (the
sub-category tree, a table per facet, the components with no record). Nothing else in index.json
changes, and a second run gives the same file. `--index <path>` merges into another copy of the
index. It ends with one line: `facets: N of M components merged, E records left out, K
categories with a sub-category list`.

**list-category.cjs** - prints one line per component of a category, sorted by id, read from
each meta.json: `id | name | pattern | provenance | aesthetics | tags | summary`. Usage:
`node tools/list-category.cjs <category> [--ids]`; `--ids` prints the ids only. Node built-ins
only, no browser.

**enrich.mjs** - for components with `"provenance": "common-pattern"` only: writes `seen_on` into
meta.json and rewrites the body of the README's "## Seen on" section. Idempotent; `--dry-run`
shows the count without writing. Observed components are never touched.

**build-sites.mjs** - turns the site catalogue into per-site recipes. Reads `catalog/sites/*.json`
and every `meta.json` (read only) and writes:
- `catalog/SITES.md`: an explanation and counts, an index of sites, then one section per site
  with recorded elements, most elements first: name (linked), summary, aesthetics, palette,
  fonts, layout, the whole-page template built from it if any, and a table of its elements.
  Each row links the kit components for that pattern: first those whose `sources` cite this
  site ("rebuilt from this site"), then up to three others with the same pattern.
- `catalog/recipes.json`: per site `{site, url, summary, aesthetics, palette, fonts, layout,
  template, elements: [{pattern, desc, rebuilt_here, components}]}`, where `template` is the
  id of the `templates/` component whose source is this site, or null. For an AI builder
  assembling "a page like site X" from kit parts.

`new:` prefixes are dropped before matching patterns; sites match by host name, ignoring
`www.`, a trailing slash and http versus https. Prints the counts (sites, elements, elements
with at least one kit component) and skips folders that have no meta.json yet.

## Galleries

**build-gallery.mjs** - writes `gallery/index.html` + `gallery/data.js` (browse the folder on disk:
preview images, live demo in the detail view, links to files) and
`dist/indie-kit-gallery.html` (one self-contained file to share: every demo inlined, live
thumbnails in sandboxed iframes, at most ~16 alive at once, README, tokens, sources and
copy buttons for the HTML snippet, CSS and JS). The page's own CSS and script are in
`tools/gallery-src/`.

**assemble.mjs** - `node tools/assemble.mjs --out <file.html> [--title "..."] <category/slug> ...`
writes one self-contained page holding the liftable snippet, CSS and script of each named
component, in order, with the demo-only rules left out. It reports ids used by more than one
component and selectors that are not scoped under a component's root class. The pages in
`examples/` were made with it.

**build-artifact.mjs** - builds the hosted gallery, a small static site in `dist/artifact/`
(deleted and rebuilt each run): `index.html`, `app.css` and `app.js` (from
`tools/artifact-src/`), `data/index.json` (one record per component, with its thumbnail
position and code file), `data/code-<n>.json` (the HTML, CSS and JS, chunked to about 3.5 MB
and fetched only when needed) and `thumbs/sheet-<n>.jpg` (sprite sheets of the previews,
48 per sheet). `--no-thumbs` keeps the existing sheets for a quick rebuild. It reads
index.json and components/ only, prints file count and sizes, and checks the hosting limits
(at most 250 files, each under 30 MB, under 60 MB in all).

**artifact-thumbs.cjs** - makes those sprite sheets with Playwright's Chromium (6 by 8
thumbnails of 300x200, JPEG quality 60; a missing preview leaves a grey tile). Called by
`build-artifact.mjs` with a jobs file; rarely run by hand.

## Making assignments for agents

These write files into `assignments/` for the agents described in BUILDER.md, RESEARCH.md,
REVIEWER.md and PHONE.md.

**assign.py** - `assign.py [per_builder=12] [per_scout=19]`: slices `taxonomy.tsv` into builder
assignments (`B-<category>-NN.tsv`, skipping keys marked "already built") and
`catalog/site-lists.txt` into research assignments of site addresses.

**assign-observed.py** - `assign-observed.py [per_file=10] [--wide] [--max=N] [--known=3]
[--new=2] [--minlen=70]`: turns research observations into builder assignments
(`O-NN.jsonl`). Picks new patterns and standout observations (with `--wide`, also specific
ordinary ones), skips anything in `observed-ledger.json`, caps takes per known pattern, per
new idea and per site, and groups them by category.

**assign-review.py** - slices every component not yet in a review file into `V-*.txt` files
(one id per line, at most 26 per file, 11 for templates); small leftovers from several
categories are merged into `V-mixed-N` files.

**assign-templates.py** - `assign-templates.py [max_sites=60]`: picks the richest catalogued
sites (at least 5 described elements and a layout note) and writes whole-page template
assignments (`T-NN.jsonl`, six sites per file). Each site is used once
(`template-ledger.json`).

## Shared code

**lib.mjs** - shared helpers for the `.mjs` tools (taxonomy, component ids, research loading,
`seen_on`, writing only when changed). Not a tool itself.

`gallery-src/` and `artifact-src/` hold the CSS and script of the two gallery pages.
