# Damask floral wallpaper
A mirrored damask wallpaper drawn as an inline SVG pattern, in three colourways with a panelled dado and a gilt-framed card.

## What it is
A formal Victorian parlour wall. One half of the motif (leaves, scrolls and a teardrop) is mirrored to make the full damask; it is stamped twice (a dark offset copy, then the lighter motif) for a flocked, raised look, with a thin diamond lattice and four-petal rosettes at the tile corners. The pattern is an SVG `<pattern>` styled entirely by CSS custom properties, so recolouring needs no edits to the drawing.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-damask-floral-wallpaper` - root, with colourway modifiers `--burgundy`, `--sage`, `--midnight`
- `__paper` - the SVG holding the pattern (`__ground`, `__lattice`, `__shade`, `__ink`, `__cut`, `__stem`)
- `__light` - lamp glow and floor shadow over the wall
- `__dado` - wooden panelling and rail along the bottom
- `__frame` and `__card` - gilt picture frame and the sample card, with `__swatches` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-motif` | ground and motif colours |
| `--ik-shade`, `--ik-hi`, `--ik-line` | shadow, edge highlight and lattice |
| `--ik-wood`, `--ik-wood-hi`, `--ik-gilt` | dado and frame |
| `--ik-card`, `--ik-ink` | card |
| `--ik-font` | font |

Slots: the card text and the colourway list. Tile size is the `scale(0.72)` in the pattern's `patternTransform`.

## Behaviour
The swatch buttons swap the colourway class on the root and remember the choice in `localStorage` under `ik:damask-floral-wallpaper`. Nothing animates.

## Accessibility
The wallpaper is `aria-hidden`. The swatches are native buttons with `aria-pressed`, and each says its name. Card text is dark ink on cream paper.

## Remix ideas
- Pink chinoiserie with birds and a white-painted dado for a tea-room page.
- Black-on-black gothic damask with silver motifs and a candle-flicker glow.
- Retro 1970s kitchen flowers in orange and brown, bigger and bolder.
