# Magnifying icon dock
A glassy dock of glossy SVG icons that swell smoothly as the pointer slides past, with name tags and a current-page dot.

## What it is
The row of app icons along a desktop's bottom edge. Each icon grows according to how near the pointer is (a smooth bell curve, so neighbours swell a little too), shows its name above it, and the current page carries a glowing dot.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-icon-dock` - root; reads `data-ik-max` and `data-ik-reach`
- `__shelf` - the glass bar (a list)
- `__slot` - one cell; `__slot--gap` is the divider
- `__icon` - the link tile with modifier colours (`--home`, `--mail`, ...), holding an inline `svg` and a `__label`
- Demo desktop only (outside the component): an open `postcard.txt` window and an inline SVG sticky note, so the dock has a desktop to sit under.

## Customise
| Token | Controls |
|---|---|
| `--ik-icon` | resting icon size |
| `--ik-glass`, `--ik-glass-edge` | shelf tint and border |
| `--ik-label-bg`, `--ik-label-text` | name tags |
| `--ik-dot` | current-page dot |
| `--ik-font` | label font |
| `--ik-ease` | smoothing |

Each icon takes `--ik-top` and `--ik-bot` for its gradient. Slots: the inline SVG glyph (white shapes work best) and the label.

## Behaviour
On pointer entry the script measures each icon's centre, then on every move (once per frame) sets `--ik-scale` from a Gaussian of the distance. Scaling uses `transform` from the bottom edge so layout never shifts; the label counter-scales to stay readable. Focus by keyboard magnifies the focused icon. Clicking sets the current page. Nothing is stored. With reduced motion there is no magnification (labels still appear).

## Accessibility
Plain links with visible labels (shown on hover and focus), `aria-current` on the active one, strong focus ring. The decorative SVGs are `aria-hidden`.

## Remix ideas
- A pixel-art taskbar of 16x16 icons that jump by whole steps instead of smoothly.
- A wooden shelf with painted ceramic icons that tilt as you pass.
- A vertical dock on the left edge of a terminal-style site with monochrome glyphs.
