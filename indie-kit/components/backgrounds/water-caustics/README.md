# Water caustics
Rippling bright light-nets across a tiled swimming-pool floor, computed on a small canvas that pauses when hidden.

## What it is
The dancing net of light you see on the bottom of a pool. A small canvas is filled pixel by pixel: two coordinates are bent by slow waves, and bright ridges are drawn where overlapping sine curves cross zero. The canvas is stretched to fill the page, which softens it. Tile grout and lane ropes are plain CSS.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-water-caustics` - root, tokens and `data-ik-*` settings
- `__canvas` - the light net
- `__tiles` - grout lines over the water
- `__lane` (and `--low`) - lane ropes
- `__card` - sample pool sign: `__kicker`, `__title`, `__rules`, `__hours`

## Customise
| Token | Controls |
|---|---|
| `--ik-water-top`, `--ik-water-deep` | water gradient |
| `--ik-light` | colour of the light net (`#rrggbb`) |
| `--ik-tile-line`, `--ik-tile-size` | grout |
| `--ik-lane-a`, `--ik-lane-b` | lane rope stripes |
| `--ik-card`, `--ik-ink` | sign |
| `--ik-font` | font |

Slots: sign text, `data-ik-pixel` (canvas pixel size, higher is faster and chunkier) and `data-ik-speed`.

## Behaviour
About 25 frames a second at a quarter of the screen size per axis. The loop stops when the tab is hidden or the section is off screen. With reduced motion it draws one frame and redraws on resize. Nothing is stored.

## Accessibility
All effect layers are `aria-hidden`. The sign is dark on near-white with a heavy border. The motion is slow and smooth.

## Remix ideas
- Moonlit lagoon: dark teal water, pale gold caustics, no tiles.
- Greenhouse fish pond with lily pads drifting over the light net.
- Bathroom-tile pastel version with rubber ducks bobbing across.
