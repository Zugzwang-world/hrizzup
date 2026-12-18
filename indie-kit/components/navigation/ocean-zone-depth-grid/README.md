# Ocean zone depth grid
Site navigation as five ocean zones, each a painted tile, with a depth gauge.

## What it is
A "choose your zone" menu where each section of the site is a layer of the sea, from bright shallows to the dark trenches. Hovering or focusing a tile makes the gauge count down to that depth.

## Seen on
[saskaw.neocities.org](https://saskaw.neocities.org/): navigation framed as ocean zones. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-ocean-zone-depth-grid` - root nav
- `__prompt`, `__gauge` (`__meters`, `__zonename`) - heading and depth readout
- `__grid` / `__cell--sun|twilight|midnight|abyss|trench` - the tiles
- `__art`, `__name`, `__blurb` - painted scene and labels

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-text` | text colour |
| `--ik-sun`, `--ik-twilight`, `--ik-midnight`, `--ik-abyss`, `--ik-trench` | zone colours |
| `--ik-frame` | border colour |
| `--ik-speed` | hover lift time |

Slots: prompt, zone names and blurbs, link targets, `data-depth` on each link.

## Behaviour
The script animates the gauge number to the depth of the hovered or focused zone. Nothing is stored. Reduced motion jumps straight to the number and removes the lift.

## Accessibility
Plain links in a labelled nav; the current page uses `aria-current`; the gauge is a polite live region.

## Remix ideas
- A space version: orbit layers from ground to deep space.
- A cave map with torchlit tiles.
- A mountain climb with altitude in place of depth.
