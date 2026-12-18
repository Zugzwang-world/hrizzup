# Construction site progress ledger
A hazard-striped work log of unfinished pages, each with a percent, a note and a brick-course progress bar, filterable and sortable.

## What it is
The honest cousin of the "under construction" gif: a list of the pages you are still building, how far along each one is, and a line about why. Bars are laid like a brick wall on a blueprint grid, so progress looks like building.

## Seen on
Inspired by [silvallyplushie.neocities.org](https://silvallyplushie.neocities.org/), which lists each work-in-progress page with a percent, a note and a picture divider bar. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-construction-site-progress-ledger` - root board with the hazard frame
- `__head` - `__title`, `__sub` and `__tools` (filter `__chip`s and the sort chip)
- `__list` of `__item`s; each holds `__row` (`__name` link, `__pct`), `__bar` with `__fill`, and `__note`

## Customise
| Token | Controls |
|---|---|
| `--ik-board`, `--ik-ink` | paper and text |
| `--ik-hazard`, `--ik-hazard-dark` | frame and divider stripes |
| `--ik-brick`, `--ik-brick-dark`, `--ik-mortar` | the filled bar |
| `--ik-blueprint`, `--ik-blueprint-line` | the empty bar |
| `--ik-fill-time` | bar growth time, 0.3s to 2s |

Set each page's progress with `data-ik-percent="0-100"` on its `<li>`. A page at 70 or more counts as "nearly there"; 100 turns the bricks green.

## Behaviour
On load the bars grow from empty to their percent. Filter chips hide items by state; the sort chip reorders by percent and back. Nothing is stored. With reduced motion the bars are drawn at full length at once.

## Accessibility
Percent is written as text and in each bar's `aria-label`. Chips are buttons with `aria-pressed`. Colour is never the only signal: the number is always shown.

## Remix ideas
- Swap bricks for knitted rows, pixel hearts or a stack of pancakes.
- A garden version where each bar is a row of growing sunflowers.
- Add a "last worked on" date per page and sort by it.
