# Seasonal banner and button table
A centred table-era page with a seasonal home-link banner and a left column of bevelled buttons.

## What it is
The 1999 home-page shape: one centred box, a header picture that is also the way home, a narrow column of chunky buttons divided by tiny spacer pieces, and a content cell. Here the banner is an inline SVG scene whose colours follow the season, and four buttons let visitors change it.

## Seen on
- [bmh.neocities.org](https://bmh.neocities.org/): a centred table page with a seasonal header image linking home and a left column of image buttons with spacer images. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-seasonal-banner-button-table` - root, tokens and `data-ik-season`
- `__banner`, `__scene`, `__sitename`, `__sub` - the home-link header
- `__grid` - two-cell layout; `__side` and `__main`
- `__button`, `__spacer` - bevelled buttons and the gaps between them
- `__seasons`, `__season` - the season picker

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | fonts |
| `--ik-page`, `--ik-side`, `--ik-text` | page colours |
| `--ik-accent`, `--ik-border` | headings, buttons, frame |
| `--ik-sky`, `--ik-ground`, `--ik-leaf`, `--ik-sun` | banner scene |
| `--ik-fade` | season fade time |

Slots: site name, subtitle, button labels, heading, intro, news list. Add a new season by adding a `[data-ik-season="..."]` block of token values and a button.

## Behaviour
Picking a season sets `data-ik-season`, which swaps token values, and remembers it in `localStorage` (`ik:seasonal-banner-button-table`). Winter shows gently drifting snowflakes. Reduced motion removes fades and drift.

## Accessibility
The banner link has an `aria-label`; spacers are `aria-hidden`; the current button uses `aria-current`; season buttons use `aria-pressed`. Layout collapses to one column on narrow screens.

## Remix ideas
- A chunky black-and-lime 'under construction' version with an animated divider.
- Replace seasons with times of day (dawn, noon, dusk, night).
- A pastel kawaii version with sticker-shaped buttons.
