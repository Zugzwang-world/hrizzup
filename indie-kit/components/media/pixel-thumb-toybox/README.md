# Pixel thumb toybox
Forty-five tiny pixel thumbnails on loose wooden shelves with hover tooltips.

## What it is
A toybox page: fifteen hand-plotted 8x8 pixel drawings (a heart, a ghost, a key, a cherry pair and so on), each in three hue variants with its own funny name, resting on shelves a little crooked, like stickers lined up on a desk. Hover or focus a thumbnail to read its name. Click to put it in your pocket; the tally remembers.

## Seen on
- [lazer-bunny.neocities.org](https://lazer-bunny.neocities.org/toybox): dozens of linked pixel thumbnails in loose rows with hover tooltips. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-pixel-thumb-toybox` - root, tokens
- `__head`, `__title`, `__text`, `__tally`, `__reset` - header, tally and reset button
- `__shelves`, `__row` - the shelves (built by the script)
- `__thumb` - a linked thumbnail; `data-tip` holds its name; `.is-got` marks it as pocketed
- `__art` - the inline SVG pixel drawing

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-text` | typography |
| `--ik-bg` | panel colour |
| `--ik-accent`, `--ik-border` | accent and outlines |
| `--ik-shelf`, `--ik-shelf-dark` | shelf wood |
| `--ik-thumb` | thumbnail size |
| `--ik-hover` | hover lift time |

Slots: the `ITEMS` list in `script.js` (names, palette letters and an 8x8 map of letters), `HUES` for variants, `PER_ROW`. To use real images, make each `__thumb` an `<a>` containing an `<img>` and keep the `data-tip`.

## Behaviour
The script builds the thumbs as inline SVG rectangles. Clicking a thumb toggles it in your pocket, updates the tally and stores the list in `localStorage` (`ik:pixel-thumb-toybox`). Links use `href="#"` and the default jump is prevented. Reduced motion removes the hover lift.

## Accessibility
Each thumb is a real link with an `aria-label`; the tooltip also shows on keyboard focus. The tally is a polite status region. Collected items show a check mark as well as fading, so colour is not the only signal.

## Remix ideas
- A sticker-shop version with white die-cut borders and a price tooltip.
- A dark arcade-cabinet version with glowing outlines and a high-score tally.
- Thumbs that animate between two frames on hover.
