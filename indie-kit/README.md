# indie-kit

indie-kit is a reference library of indie-web components: the things people build by hand on
personal sites, such as guestbooks, webrings, window frames, music players, hit counters,
shrines and whole home pages. Every component is original code and art, rebuilt from a
pattern, with a live demo, a README and machine-readable tags.

Alongside the components is a catalogue of real, popular indie sites (mostly on Neocities):
what each one is made of, and which kit components rebuild each part.

It is reference material for an AI-assisted builder of indie personal sites. The builder
reads the indexes, picks components (or a whole-page template), lifts them into a page and
restyles them through their design tokens. People can browse and use it the same way.

For the numbers (how many components, per category, how many sites), see `INDEX.md`,
`index.json` and the top of `catalog/SITES.md`. They are generated, so they are always current.

## Folder map

```
components/<category>/<slug>/   one component (see "A component folder" below)
index.json, INDEX.md            the component index: every meta.json plus where its pattern was seen (generated)
catalog/sites/*.json            research notes, one file per surveyed site
catalog/SITES.md                each site broken down into kit components, richest sites first (generated)
catalog/recipes.json            the same, for tools: "a page like site X" from kit parts (generated)
catalog/SOURCES.md              every surveyed site in one list (generated)
catalog/patterns.json           every pattern seen in research, with its sites (generated)
catalog/new-patterns.json       patterns found in research that are not in the taxonomy (generated)
catalog/by-category/*.json      research observations grouped by pattern, per category (generated)
catalog/site-lists.txt          the site addresses that were surveyed
FACETS.md                       the second layer of categorisation: the facet record format and its vocabulary
catalog/facets/*.json           facet records, one main file per category: sub-category, role, era, mood, palette and more
catalog/facets.json             every valid facet record in one file, with the sub-category tree and counts (generated)
catalog/TAXONOMY.md             the sub-category tree and one table per facet, with counts (generated)
briefs/                         briefs for later waves of agents: facet-agent.md, for the agents that write the facet records
taxonomy.tsv                    categories and pattern keys: category|pattern-key|hint
SPEC.md                         the contract every component follows
RESEARCH.md                     how a site was surveyed and the shape of a research file
BUILDER.md, REVIEWER.md, PHONE.md   briefs for the agents that built, reviewed and phone-checked components
gallery/                        a browsing page for this folder on disk (generated)
dist/indie-kit-gallery.html     the whole library in one shareable, offline file (generated)
dist/artifact/                  the hosted gallery: a small static site (generated)
docs/USING-WITH-AN-AI-BUILDER.md  how an AI site-builder finds, lifts, restyles and combines parts
examples/                       three pages assembled from kit parts with tools/assemble.mjs
tools/                          validation, screenshots, index, catalogue and gallery builders, and the assembler
assignments/                    work slices handed to agents, and their ledgers
logs/                           run logs and logs/shots.json
```

## The 17 categories

| Category | What is in it |
|---|---|
| `audio` | music players, playlists, now-playing cards and other sound toys (all sound synthesized) |
| `backgrounds` | tiled patterns, starfields, rain, grids and other full-area backdrops |
| `content` | about-me cards, favourites lists, reviews, diaries, character sheets and other text blocks |
| `decorations` | dividers, borders, 88x31 buttons, stamps, blinkies and other ornaments |
| `forms` | buttons, inputs, checkboxes and whole small forms in period styles |
| `interactions` | cursor trails, click bursts, hover effects and other reactions to the visitor |
| `layouts` | page skeletons: sidebars, three columns, table-era grids, splash and entry pages |
| `media` | photo frames, galleries, lightboxes, slideshows and video frames |
| `motion` | reusable animation presets (float, wobble, spin, pulse...) to put on anything |
| `navigation` | nav bars, tabs, link boxes, jump menus, breadcrumbs and sitemaps |
| `social` | guestbooks, chatboxes, comments, webrings, hit counters and follow buttons |
| `templates` | whole home pages, each put together the way one featured site is |
| `text-effects` | marquees, blinking, rainbow, glitch, typewriter and other animated or styled text |
| `themes` | whole-look style sets (a desktop OS look, vaporwave, chaotic early-web) |
| `toys` | virtual pets, small games and other things to play with |
| `widgets` | clocks, calendars, moon phases, mood and status boxes |
| `windows` | window frames and desktop chrome: old OS windows, terminals, draggable windows |

`taxonomy.tsv` lists every pattern key in each category, with a hint.

## A component folder

`components/<category>/<slug>/` holds:

- `index.html`: a standalone demo page. The part to lift sits between `<!-- ik:start -->` and
  `<!-- ik:end -->`; its root element has the class `ik-<slug>`.
- `style.css`: all styling. Demo-only backdrop rules use `.ik-demo` and `.ik-demo__stage`;
  everything else starts with `.ik-<slug>`. Colours, fonts, sizes and speeds are `--ik-*`
  custom properties (design tokens) on the root class.
- `script.js` (only when needed): one self-contained function that sets up every
  `.ik-<slug>` on the page, configured through `data-ik-*` attributes.
- `README.md`: what it is, where it was seen, its parts, its tokens and slots, behaviour,
  accessibility and remix ideas.
- `meta.json`: id, name, category, pattern, summary, tags, aesthetics, provenance, sources,
  tokens, slots, whether it uses script, what kind of motion it has, and an accessibility note.
- `preview.jpg`: a 900x600 screenshot (generated).

`SPEC.md` has the full contract.

### Lifting a component into a page

1. Copy the markup between the `ik:start` and `ik:end` markers into your page.
2. Copy `style.css` without the `.ik-demo` and `.ik-demo__stage` rules (those only stage the demo).
3. If there is a `script.js`, include it once, after the markup, before `</body>`.
4. Restyle by changing the `--ik-*` tokens (listed in meta.json and the README's "Customise"
   table), and replace the demo text in the slots with your own.

There are no outside files to fetch: no web fonts, CDNs, remote images or embeds. Art is CSS,
SVG, canvas or Unicode, and sound is made in the browser.

For a whole page, start from a `templates/` component: its root is the page shell and each
section is a named part (`__nav`, `__updates`, ...) that can be swapped or removed. Its
README's "Anatomy" maps each section to a kit pattern. `catalog/recipes.json` does the same
for every catalogued site, so a builder can assemble "a page like site X" from kit parts.

## Provenance and source links

All code, text and art in indie-kit are original. Nothing is copied from any site or product:
no code, wording, images, characters or brand names. Ideas are rebuilt from a written
description of a pattern.

- `"provenance": "observed"` means the component was built from one research observation.
  Its `sources` name the site and the page where the pattern was seen, with a one-line note
  in our own words. Templates are always observed, with one source: the site whose structure
  and mood they follow.
- `"provenance": "common-pattern"` means it is a widespread indie-web idea with no single
  source. `sources` is empty, and `seen_on` lists up to six catalogued sites where the
  pattern was observed, as examples.
- A site is cited only where it was really observed during the survey, never from memory.
  A citation says where a pattern was seen; it is not a claim that anything was taken from it.

## Browsing

- `gallery/index.html`: open it in a browser to browse this folder. Search, filter by
  category, and open any component to see its live demo, tokens, sources and files.
- `dist/indie-kit-gallery.html`: one self-contained file that works offline and can be
  shared on its own. It also shows each README and lets you copy the HTML, CSS and JS.
- `dist/artifact/`: the hosted gallery, a small static site with sprite-sheet thumbnails
  and code loaded on demand.
- `INDEX.md`: every component as a table per category.
- `catalog/SITES.md`: every catalogued site with the components that rebuild its parts.

## Facets: the second layer

The 17 categories say what a component is. Facets say where it goes, what it feels like and
when to pick it. Every component gets one record: a `subcategory` from its category's own
list, a `role` on the page, an `era`, one to three `mood` words, a `palette`, a `size`, its
`interactivity`, `motion` and `sound`, a `use_when` sentence and up to four `pairs_with` ids.
`FACETS.md` has the format and the vocabulary; the records live in `catalog/facets/*.json`.
`node tools/build-facets.mjs` checks them, copies each valid record into its `index.json`
entry as `facets`, sets the top-level `taxonomy` (every sub-category with its description),
and writes `catalog/facets.json` and `catalog/TAXONOMY.md`, the whole tree with counts.

## Using it with an AI builder

- `docs/USING-WITH-AN-AI-BUILDER.md` is the short guide: how to find parts in `index.json`,
  how to start from a template or from `catalog/recipes.json` ("a page like site X"), how to
  lift a part, restyle it through its `--ik-*` tokens, and combine parts on one page.
- `node tools/assemble.mjs --out page.html <category/slug> ...` puts the liftable snippets of
  the named components on one self-contained page and reports id clashes and unscoped rules.
- `examples/` holds three pages made that way, each from nine components, with the exact
  commands in `examples/README.md`. They were opened in a browser at desktop and phone width
  with no errors and no clashes between parts.

## Rebuilding the indexes

See `tools/README.md` for every tool. A full rebuild, from this folder:

```
node tools/validate.mjs --all
node tools/shots.cjs --all
node tools/build-index.mjs
node tools/enrich.mjs
node tools/build-index.mjs
node tools/build-facets.mjs
node tools/build-sites.mjs
node tools/build-gallery.mjs
node tools/build-artifact.mjs
```

## Known limits

- Ids inside a snippet are prefixed with the component's slug, so they do not clash with
  other components. Two copies of the same component on one page still share ids: suffix
  them (and any `for`, `aria-*` or `href="#..."` that points at them) in the second copy.
- Audio is synthesized with WebAudio and starts only after a click. It was checked for
  errors, not by ear.
- Previews were shot in headless Chromium, which has no proprietary fonts such as Impact,
  so some headings in `preview.jpg` show a fallback font. The CSS still asks for the
  intended font first.
- Phone layouts were checked by machine for sideways scrolling and looked at 360px wide.
  Other phone sizes were not looked at one by one.
- A few folder names use an era word such as `win9x` or `geocities` as a style description.
  They describe a look; they are not products or brands, and nothing from them is copied.
- Each part keeps its own palette, so a page assembled from several parts reads as a scrapbook
  of styles until their `--ik-*` tokens are set to one shared palette.
- Page-level parts (templates, layouts, backgrounds, themes, splash and boot screens, desktops)
  size themselves by the viewport on purpose. Two device frames (`windows/flip-phone-frame`,
  `windows/pocket-organizer-frame`) and two badge sets still size by the viewport too, and can
  overflow a column narrower than about 300px.
- Some CSS drawings follow the general look of an era's hardware and software (handheld consoles,
  pocket players, 1990s desktops). Reviewers redrew the ones that read as one specific product;
  look again before using any of them commercially.
- The last 60 components and templates built (the final two rounds) had one review pass and a
  phone look; only the weakest ten of them also got a polish pass.
- The last 26 builds (17 whole pages and 9 elements) were made by the top models in a short window. A second agent reviewed all of them except four whole pages, which passed the automatic checks only: `templates/gingham-sticker-stack-link-row`, `templates/image-link-button-stack-pets`, `templates/bright-rain-splash-warnings` and `templates/gothic-dialogue-yes-gate` (the last has five sections, one under the kit's minimum of six).
- Facets were written in one pass per category and audited once, mostly for the era field. About 200 records (the second halves of content, templates and social) were judged mainly from summaries and tags, so palettes, moods and `pairs_with` deserve a second look before anything depends on them.
- The 14 starter collections pass their check (every id exists), but six of them were matched on facets alone and never looked at as a set.
