# Using indie-kit with an AI builder

indie-kit is a parts library for indie personal websites. An AI builder picks parts, restyles them for one person, and puts them together on a page. This guide says how.

## Finding parts

Start from `index.json`. It holds one entry per component with these fields:

- `id` (`category/slug`), `name`, `summary` and `tags`: what the part is and what words a person might use for it.
- `category`: the kind of part (navigation, content, social, widgets, toys, audio, motion, templates and so on). A page usually needs one navigation, one header, two or three content blocks, one social block, one small toy or widget, and a footer.
- `aesthetics`: the look (web1, 90s, pixel, kawaii, terminal, cyber, cottagecore and more). Filter on this first so the parts on one page suit each other.
- `tokens` and `slots`: what can be restyled and what text or data the person fills in.
- `provenance` and `sources`: whether the part is a common indie pattern or was inspired by something seen on a given site.

For "make me a page like site X", read `catalog/recipes.json`. Each recipe describes a real indie site (summary, aesthetics, layout) and lists, for each element of that site, the library components that rebuild it, plus a `template` to start from. Templates (the `templates` category) are whole pages and are the quickest starting point: begin with a template and swap or add parts.

## Choosing parts by facets

Entries in `index.json` also carry a `facets` object (`FACETS.md` has every field and value). An entry without one has not been classified yet, so treat it as a fallback. Facets narrow a category down to the few parts that fit one page:

- `facets.subcategory` splits a category by purpose. The top-level `taxonomy` object in `index.json` lists each category's sub-categories with a one-line description, and `catalog/TAXONOMY.md` shows them with counts. Pick the sub-category first.
- `facets.role` says where the part sits: `page`, `section`, `header`, `sidebar`, `footer`, `inline`, `overlay`, `backdrop` or `utility`. Filter on it when filling one slot of a layout.
- `facets.era`, `facets.mood` (a list of one to three) and `facets.palette` keep a page coherent. Choose one era and one or two moods for the whole page, and prefer parts with the same palette or `themeable`, which take their colours from the page.
- `facets.use_when` is one sentence on when to pick this part over its neighbours. Read it for the last few candidates and choose the one whose sentence matches the person's site.
- `facets.pairs_with` lists up to four other ids that suit the part in look and purpose. Use them to fill the next slot, after checking that each still fits the page's era and mood.

```js
const { components, taxonomy } = JSON.parse(fs.readFileSync('index.json', 'utf8'));
console.log(taxonomy.widgets); // one category's sub-categories, each with its description
const picks = components.filter((c) => c.facets
  && c.category === 'widgets' && c.facets.role === 'sidebar'
  && ['y2k', 'blog-2000s'].includes(c.facets.era)
  && c.facets.mood.includes('cozy')
  && ['pastel', 'themeable'].includes(c.facets.palette));
for (const c of picks) console.log(c.id, '|', c.facets.subcategory, '|', c.facets.use_when);
const next = picks.flatMap((c) => c.facets.pairs_with || []); // ids to consider for the next slot
```

## Lifting a part

Each component folder has `index.html`, `style.css`, often `script.js`, and `meta.json`. In `index.html` the part itself sits between `<!-- ik:start -->` and `<!-- ik:end -->`; everything outside the markers is demo scaffolding. The first element inside the markers carries the root class, `ik-<pattern>`, and every rule in `style.css` is scoped under it. Rules whose selectors start with `.ik-demo` style the demo backdrop only and should be dropped. `script.js` finds its root element(s) by class, so it works wherever the markup is placed.

## Restyling it

Do not edit the rules. Set the `--ik-*` custom properties listed under `tokens` in `meta.json`, on the root class or on a wrapper around it: colours, fonts, sizes, timings. To give a whole page one theme, set the same palette on every part (for example `--ik-ink`, `--ik-accent`, `--ik-font`). Change the content through the `slots`: titles, intro lines, list entries, data attributes such as `data-ik-max`. Keep the class names and the structure the script expects.

## Combining parts

`tools/assemble.mjs` does the mechanical work:

```
node tools/assemble.mjs --out page.html --title "My page" navigation/breadcrumb-trail content/blog-post-list social/guestbook-classic
```

It takes each part's snippet in order, wraps it in its own `<section>`, collects every `style.css` (without demo rules) into one `<style>`, puts each `script.js` after the markup, and adds a small neutral page shell. It also reports two clashes without failing: an `id` used by more than one part, and any selector not scoped under its part's root class. If ids clash, rename them in one part, including the matching `for`, `aria-labelledby` and script lookups. Never place the same part twice on a page without renaming its ids. See `examples/` for three finished pages and the commands that made them.

Motion presets in the `motion` category are applied by class: include the preset's CSS once, then add its class to any element that should move.

## Accessibility and reduced motion

Each `meta.json` has an `a11y` note. Keep what it describes: real labels and buttons, visible focus, `aria-live` regions, alt text, headings in order. Every animation already respects `prefers-reduced-motion`; do not remove those blocks when restyling, and give any new motion the same treatment. Check text contrast again after changing colour tokens.

## What the source links mean

`seen_on` and `sources` name sites where a pattern was seen. They are credit and reference only: they show that real indie sites do this. The code and the art in the library are original, written for indie-kit, and nothing from the source sites is copied. A builder should not fetch or copy anything from those sites either.

## Honest limits (found while building the examples)

- Assembling nine parts from different authors worked cleanly: no script errors, no id clashes, no leaking rules, no sideways scroll at 360px.
- Parts keep their own palettes, so an unthemed page looks like a scrapbook of styles. Setting shared tokens is the builder's job.
- Some parts were made as whole pages. `layouts/diary-journal-page` keeps `min-height: 100vh`, which leaves a tall empty band when it is one block among others; override it on the root or use layouts as page frames, not blocks.
- At 360px `toys/memory-match` is wider than its section on the inside; its overflow is clipped, so it does not scroll the page, but its edge can be cut off.
- The clash checks are text based: they see ids written in the markup, not ids a script creates later, and they read selectors, not what a script styles inline.
