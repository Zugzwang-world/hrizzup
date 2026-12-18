# Peel sticker pack
A notebook page with a wavy title, a header cluster of stickers and a row of four die-cut stickers you can move.

## What it is
A scrapbook-style header: a bobbing rainbow title, a flapping butterfly, two smiling stars and a daisy around it, and under the "my thoughts" heading a row of strawberry, cloud, sun and heart stickers. Each sticker has a white die-cut edge, lifts on hover with a peeling corner, and can be dragged anywhere on the page.

## Seen on
[caehdus.neocities.org](https://caehdus.neocities.org/): a header cluster of a butterfly, stars, a flower and an animated title, with a row of four stickers under the thoughts heading. Ours is an original rebuild of the idea, with our own drawings.

## Anatomy
- `.ik-peel-sticker-pack` - root: the notebook page (ruled paper, margin line, binder holes)
- `__head`, `__title`, `__ch` - the header and the wavy title, one span per letter
- `__sticker` - a sticker button with a `--a-butterfly`, `--a-star`, `--a-star2`, `--a-flower` or `--row` modifier and an inline SVG
- `__row`, `__note`, `__reset` - the sticker row, the diary text and the tidy-up button

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line`, `--ik-margin` | the notebook paper |
| `--ik-ink` | text and faces |
| `--ik-pink`, `--ik-sky`, `--ik-sun`, `--ik-leaf`, `--ik-grape`, `--ik-red` | sticker colours |
| `--ik-die-cut` | the white sticker border |
| `--ik-wave-time` | speed of the title wave |

Slots: the title, the stickers' SVG, the diary paragraph.

## Behaviour
Drag a sticker with mouse, finger or pen, or focus it and use the arrow keys. A grabbed sticker rises above the rest. "Tidy up" puts them back. Positions are remembered in `localStorage` under `ik:peel-sticker-pack`. With reduced motion the title and butterfly stand still and hover changes are instant.

## Accessibility
Stickers are buttons with labels and a visible dashed focus ring; arrow keys move them by 8 pixels. The title has an `aria-label` with plain text. Nothing flashes.

## Remix ideas
- Holographic foil stickers with a shifting rainbow sheen.
- A dark bedroom-wall version with glow-in-the-dark star stickers.
- Let visitors peel a sticker off the page and carry it to a guestbook.
