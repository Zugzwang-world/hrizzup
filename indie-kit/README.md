# indie-kit

indie-kit is a reference library of indie-web components: the things people build by hand on
personal sites, such as guestbooks, webrings, window frames, music players, hit counters and
shrines. Each component is original code and art, rebuilt from a pattern, with a live demo,
a README and machine-readable tags. Alongside it is a catalogue of where each pattern was
seen on real, popular indie sites.

It is meant to be read by people and by an AI-assisted site builder that picks components
and restyles them through their design tokens.

## Layout

```
components/<category>/<slug>/   one component: index.html, style.css, script.js (if needed),
                                README.md, meta.json, preview.jpg (generated)
catalog/sites/*.json            research notes, one file per surveyed site
catalog/patterns.json           every pattern seen, with the sites (generated)
catalog/new-patterns.json       patterns not yet in the taxonomy (generated)
catalog/by-category/*.json      observations grouped by pattern, per category (generated)
catalog/SOURCES.md              every surveyed site (generated)
taxonomy.tsv                    categories and pattern keys: category|pattern-key|hint
SPEC.md                         the contract every component follows
RESEARCH.md                     the shape of a research file
index.json, INDEX.md            the component index (generated)
gallery/                        browsing page for this folder (generated)
dist/indie-kit-gallery.html     the whole library in one shareable file (generated)
tools/                          validation, screenshots, index and gallery builders
logs/                           run logs and logs/shots.json
```

## Rules

1. Original code and art only: ideas are rebuilt, nothing is copied from any site or product.
2. No network: no CDNs, web fonts, remote images or embeds; art is CSS, SVG, canvas or Unicode.
3. Honest sources: a site is cited only where it was really observed; otherwise "common pattern".

## Browsing

- Open `gallery/index.html` in a browser to browse this folder: search, filter by category,
  and open any component to see its live demo, tokens, sources and files.
- Or open `dist/indie-kit-gallery.html`, a single self-contained file that works offline and can
  be shared on its own. It also shows each README and lets you copy the HTML, CSS and JS.
- `INDEX.md` lists every component as a table per category.

## Rebuilding

See `tools/README.md`. In short: `node tools/validate.mjs --all`, `node tools/shots.cjs --all`,
`node tools/build-index.mjs`, `node tools/enrich.mjs`, `node tools/build-index.mjs`,
`node tools/build-gallery.mjs`.
