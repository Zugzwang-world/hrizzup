# Comparison table
Side-by-side review table of three products with ticks, stars, a winner cell and a clickable favourite column.

## What it is
The "I tested them all" review table from fan pages and hobby blogs: features down the side, products across the top, a verdict on the bottom row.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-comparison-table` - root and tokens
- `__title`, `__intro` - heading and blurb
- `__toggle` - checkbox that hides rows where every product matches (`__diff`)
- `__scroll` - focusable horizontal scroller around `__table`
- `__pick` - header button that highlights a product's column
- `__yes`, `__no`, `__win` - tick, cross and winner cell styles
- `__note` - live status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-paper`, `--ik-ink`, `--ik-border` | card, text and lines |
| `--ik-head-bg`, `--ik-head-text` | header row |
| `--ik-stripe` | row label cells |
| `--ik-pick` | picked column |
| `--ik-yes`, `--ik-no`, `--ik-win` | verdict colours |

Slots: title, intro, product names (add a column by adding a header, cells and the next `data-col`), feature rows, verdict row.

## Behaviour
Clicking a product name highlights its whole column and remembers it under `ik:comparison-table`; click again to clear. The checkbox hides rows whose cells are all identical. The winner cell wobbles gently; reduced motion stops it.

## Accessibility
Proper `<th scope>` headers, a focusable scroll region for narrow screens, toggle buttons with `aria-pressed`, and a polite status line.

## Remix ideas
- A green-screen terminal "benchmark results" table comparing text editors.
- A glossy 2000s phone spec sheet with chrome headers.
- A cottagecore seed-packet comparison, tulips versus peonies, with pressed-flower ticks.
