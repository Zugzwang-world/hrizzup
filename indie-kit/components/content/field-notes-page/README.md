# Field notes page
A graph-paper field notebook page with pencil sketches that open their notes, plus a tally counter for what you spotted.

## What it is
One page from an invented naturalist's notebook: a title, a dated weather line, three inline-SVG pencil sketches, a notes panel and a margin with a tide stamp and a to-do list. Pick a sketch to read the note written about it, and tick off how many you saw.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-field-notes-page` - root, the paper with grid, margin rule, binding holes and tape
- `__head`, `__vol`, `__title`, `__meta` - page number, heading and the date/weather line
- `__sketches` - column of `__spec` buttons, each holding an SVG sketch (`__ink`, `__hatch` strokes) and a `__cap` caption
- `__detail` - live notes panel: `__name`, `__latin`, `__note` and the `__tally` row (`__tick`, `__count`, `__reset`)
- `__margin` - `__stamp`, `__todo` list and `__scrawl`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page colour |
| `--ik-grid` | graph-paper lines |
| `--ik-ink`, `--ik-text` | pencil/heading and body colours |
| `--ik-margin-line` | red margin rule and title underline |
| `--ik-accent` | stamp, species name, focus ring |
| `--ik-tape` | tape and button fill |
| `--ik-hand`, `--ik-print` | handwriting and label fonts |
| `--ik-cell` | grid square size and line height |

Slots: title, date line, each specimen's `data-ik-name`, `data-ik-latin`, `data-ik-note` and its SVG, the to-do items.

## Behaviour
Clicking a sketch marks it pressed and fills the notes panel from its `data-ik-*` attributes. "tick one" adds to that specimen's tally, "rub out" resets it. Tallies are kept in `localStorage` under `ik:field-notes-page`. Only the small tilt on the sketches transitions; reduced motion turns that off.

## Accessibility
Sketches are real buttons with `aria-pressed` and image labels. The panel is `aria-live="polite"` so the new notes are announced. The counter is an `output`. Text contrast is high on the paper and every control has a visible focus ring.

## Remix ideas
- A deep-sea logbook: navy paper, white pencil, sonar-green stamp.
- A star-spotter's notebook on black paper with constellation sketches.
- A bakery-recipe testing page where the tally counts loaves and the sketches are dough shapes.
