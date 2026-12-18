# Constellation lines
A night sky of glowing stars that you join into named constellations; the lines draw themselves in.

## What it is
A star map made of inline SVG. Four invented constellations sit in a sky of twinkling dust. Choosing one draws glowing lines from star to star, one after another, and prints its name and a little made-up legend.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-constellation-lines` - root, holds tokens and `data-ik-sky-stars`
- `__sky` and `__svg` - the sky frame and the drawing
- `__dust` - faint background stars, filled in by the script
- `__group` - one constellation: `__line` elements, `__star` circles and a `__name` label; `data-ik-key` and `data-ik-lore` describe it
- `__controls` and `__chip` - one toggle button per constellation, plus Connect all and Rub out
- `__lore` - the polite status line

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | the sky gradient |
| `--ik-star`, `--ik-star-glow` | star and halo colours |
| `--ik-line` | line colour |
| `--ik-label` | name colour |
| `--ik-chip`, `--ik-chip-on` | buttons |
| `--ik-draw-time` | drawing speed |
| `--ik-font` | text font |

Slots: add a group by copying one `__group` and a matching `__chip` with the same key; edit coordinates freely (the viewBox is 900 by 480). Every line needs `pathLength="1"`.

## Behaviour
Buttons, or clicking the stars, toggle a constellation: lines animate with a stroke-dash transition staggered by `--ik-i`. Hovering or focusing previews it as a dotted outline. Nothing is stored. With reduced motion lines and names appear instantly and the twinkling stops.

## Accessibility
The SVG has a descriptive label. Each constellation is operable through a button with `aria-pressed`; the lore line is `aria-live="polite"`. Twinkling is slow and small.

## Remix ideas
- Hand-inked sepia chart with brass pins and string instead of glowing lines.
- Pixel-art stars on a neon synthwave horizon.
- Your own friends' names as constellations on a guestbook page.
