# Facets: the second layer of categorisation

The 17 category folders say what a component is. Facets say where it goes, what it feels like and when to pick it, so that a site builder (a person or an AI) can ask for "a cozy pastel sidebar widget from the diary era" and get a short list.

Every component gets one facet record. Records live in `catalog/facets/*.json`, one main file per category, written by agents who looked at every component. `tools/check-facets.mjs` checks them; `tools/build-facets.mjs` merges them into `index.json` and writes `catalog/TAXONOMY.md`.

## File format

```json
{
  "category": "content",
  "subcategories": {
    "about-and-profile": "Boxes that introduce the site owner: bios, fact sheets, likes and dislikes.",
    "blog-and-diary": "Dated entries and the furniture around them."
  },
  "items": {
    "content/about-me-card": {
      "subcategory": "about-and-profile",
      "role": "section",
      "era": "modern-indie",
      "mood": ["cozy", "cute"],
      "palette": "pastel",
      "size": "small",
      "interactivity": "none",
      "motion": "none",
      "sound": false,
      "use_when": "Pick it for a short, friendly introduction near the top of a personal home page.",
      "pairs_with": ["social/status-mood-box", "widgets/now-playing-card"]
    }
  }
}
```

A file that covers the second part of a category, or components built later, has only `items`; its records use the sub-category list of the category's main file (`catalog/facets/<category>.json`).

## Fields

| Field | Values |
|---|---|
| `subcategory` | one slug from the category's own list: 5 to 12 per category, kebab-case, split by what a builder would look for (purpose first, look second) |
| `role` | where it sits on a page: `page` (a whole page), `section` (a block in the main column), `header`, `sidebar`, `footer`, `inline` (inside a line of text or a row of small things), `overlay` (floats above the page: popups, cursor effects, corner pets), `backdrop` (behind everything), `utility` (a class or preset applied to other things) |
| `era` | the period its look comes from: `pre-web` (older than the web: arcade cabinets, 8-bit and handheld games, cassette decks, television sets, print and paper objects), `web-90s` (tiled backgrounds, bevels, under-construction signs), `y2k` (glossy, pixel, sparkles, blinkies), `blog-2000s` (diary and journal layouts), `profile-2000s` (customised social profile pages), `microblog-2010s` (soft grunge, pastel moodboards, collage), `os-nostalgia` (desktop windows, terminals, old system chrome), `modern-indie` (today's hand-made web: clean type with quirky details), `timeless` (no particular era) |
| `mood` | 1 to 3 of: `cozy`, `cute`, `spooky`, `dreamy`, `nerdy`, `chaotic`, `elegant`, `nostalgic`, `playful`, `edgy`, `calm`, `loud`, `whimsical`, `melancholy` |
| `palette` | the colours as built: `pastel`, `neon`, `dark`, `earthy`, `monochrome`, `rainbow`, `brights`, `muted`, or `themeable` (no strong colours of its own; it takes them from the page) |
| `size` | `tiny` (a badge or button), `small` (a card or widget), `medium` (a section), `large` (most of a screen), `full-page` |
| `interactivity` | the most a visitor does with it: `none`, `hover`, `click`, `input` (typing or a form), `drag`, `game` |
| `motion` | `none`, `subtle`, `lively` |
| `sound` | `true` or `false` |
| `use_when` | one plain sentence, 20 to 180 characters, telling a builder when to pick this part over its neighbours: what kind of site, what job. Not a description of the part |
| `pairs_with` | optional: up to 4 ids of other components, in any category, that suit it in look and purpose |

## Rules of thumb, so that the categories agree

- Arcade, 8-bit, handheld-game, cassette, television and print-object looks are `pre-web`. Vaporwave looks are `microblog-2010s`. Desktop windows and terminals are `os-nostalgia`.
- `palette` describes the demo as built; `themeable` only when the part has no strong colours of its own.
- `interactivity` is what the part is for, not an incidental button in its demo.
- `sound` is true only when the part's own code makes sound.

## After the merge

`tools/build-facets.mjs` adds to every component entry in `index.json` a `facets` object (the record above, unchanged) and adds a top-level `taxonomy` object: `{ "<category>": { "<subcategory-slug>": "<description>" } }`. `catalog/TAXONOMY.md` shows the whole tree with counts.
