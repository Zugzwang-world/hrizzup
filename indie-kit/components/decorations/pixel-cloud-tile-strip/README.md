# Pixel cloud tile strip
Five identical pixel-art cloud tiles across the top of a page, drawn once and used five times.

## What it is
A repeated-texture header: one cloud tile is defined as an inline SVG symbol and placed five times side by side, so the repeat shows and becomes part of the look. Tiles bob a few pixels in steps, offset from one another. A night switch swaps every sky and cloud colour, and a seams toggle opens a gap between tiles.

## Seen on
[kry.pt](https://kry.pt/) opens with a horizontal strip of five identical cloud images. This is an original rebuild of the idea, with our own pixel clouds and copy.

## Anatomy
- `.ik-pixel-cloud-tile-strip` - root (the whole header) and tokens; `data-ik-tiles` sets the count
- `__defs` - hidden SVG holding the `ik-pcts-tile` symbol
- `__strip` and `__tile` - the grid and each tile (`--ik-i` staggers the bob)
- `__body`, `__title`, `__tag`, `__nav`, `__text`, `__log` (a dated weather diary), `__controls`, `__btn` - the page content under the sky

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-mid`, `--ik-sky-low` | the three sky bands inside each tile |
| `--ik-cloud`, `--ik-cloud-lit`, `--ik-cloud-shade` | the cloud's three tones |
| `--ik-page`, `--ik-ink`, `--ik-accent` | page, text and highlight |
| `--ik-font` | page font |
| `--ik-gap` | space between tiles (0 to 10px) |
| `--ik-drift` | length of one bob (2s to 8s) |

Slots: title, tagline, links, text, and `data-ik-tiles`. To use another picture, redraw the symbol or replace each `use` with an image.

## Behaviour
The script sets the tile count and wires two toggles (night, seams), remembering both in `localStorage` under `ik:pixel-cloud-tile-strip`. Below 480px only three tiles show. With reduced motion nothing bobs.

## Accessibility
The strip is announced once as an image; the individual tiles are hidden. Buttons use `aria-pressed`. Both colour modes keep text at strong contrast.

## Remix ideas
- Swap the cloud for a skyline, a row of hills or a tile of ocean waves.
- A single wide cloud image repeated as a CSS background instead of five elements.
- Make each tile a link to a different section of the site.
