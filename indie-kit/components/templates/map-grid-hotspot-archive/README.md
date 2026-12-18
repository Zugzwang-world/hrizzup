# Map grid hotspot archive
A reference-library home page: an inked island divided into clickable sheet squares, with notices, search and a history note.

## What it is
A home page for an archive of hand-drawn reference maps. A drawn island sits under a lettered grid; each land square is a button that shows what its sheet holds. Below come a copyright request, dated notices, a filterable page list and a short history with years online and a view count.

## Seen on
[keymapsgb.neocities.org](https://keymapsgb.neocities.org): borrows the grid-over-map navigation, the italic copyright request, dated update notices, the history note with a view count, the search pages and the ruled, plain structure. All content and art here are original.

## Anatomy
1. `__header` - title and subtitle
2. `__notice` - italic copyright request (`notice-warning-boxes`)
3. `__map` - `__island` with `__coast` SVG and `__grid` of `__cell` buttons, plus the `__sheet` panel (`image-hotspots`)
4. `__updates` - dated `__log` (`changelog-update-log`)
5. `__search` - `__query`, `__kind` filters and `__pages` list (`search-filter-list`)
6. `__history` - years online and views (`site-age-counter`)
7. `__footer` - links; `__rule` separators between sections

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | paper and panel colours |
| `--ik-ink`, `--ik-accent`, `--ik-border` | text, red accent, rules |
| `--ik-sea`, `--ik-land` | map colours |
| `--ik-heading-font`, `--ik-font` | font stacks |

Slots: `data-ik-since` (start year), each cell's `data-sheet`, `data-name`, `data-rail`, `data-mine`, `data-air`, the notices, the page list with `data-kind`.

## Behaviour
The first land square is selected on load so the sheet panel always shows a sheet; clicking a square selects it and fills the panel; typing in the search box or choosing a kind hides non-matching pages; years online comes from `data-ik-since`; the view count adds one per visit in this browser and is kept in `localStorage` under `ik:map-grid-hotspot-archive`. No animation.

## Accessibility
Squares are buttons with `aria-pressed` inside a labelled group; sea squares are not focusable; the sheet panel is a polite live region; focus rings are visible.

## Remix ideas
- Replace the island with a floor plan of a school and the squares with rooms.
- Colour the sea dark and the land neon for a cyber star-chart.
- Swap the map for a tarot spread where each square opens a card.
