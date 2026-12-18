# Lily-of-the-valley lace dividers
Three delicate vector dividers with hanging white bells, leaves and a lace ribbon.

## What it is
Section dividers for a letter-writing or stationery page, drawn as inline SVG so they scale to any column. One arches from the middle, one trails along the width, and one is a scalloped lace ribbon tied in a bow with bells hanging from the knot.

## Seen on
[starry-knight.neocities.org](https://starry-knight.neocities.org/): three lily-of-the-valley divider graphics. Ours is an original rebuild of the idea, drawn from scratch.

## Anatomy
- `.ik-lily-valley-lace-dividers` - root on each divider, with `--arch`, `--trail` or `--ribbon`
- `__stem`, `__ped`, `__leaf`, `__vein` - the plant
- `__bell`, `__shade`, `__hl` - one bell; `__swing` wraps it for the hover sway
- `__band`, `__eyelet2`, `__stitch`, `__ribbon`, `__ribbon-dk` - the lace and the bow

## Customise
| Token | Controls |
|---|---|
| `--ik-stem`, `--ik-leaf`, `--ik-leaf-light` | greenery |
| `--ik-bell`, `--ik-bell-shade`, `--ik-bell-line` | the bells |
| `--ik-ribbon`, `--ik-ribbon-dark`, `--ik-lace` | ribbon and lace |
| `--ik-swing` | hover swing angle |

Slot: each divider's `aria-label`.

## Behaviour
CSS only. Hovering a divider makes its bells swing twice, out of step. With reduced motion nothing moves.

## Accessibility
Each divider is a labelled image. No flashing; the swing is small and only on hover.

## Remix ideas
- Swap the bells for snowdrops and the pink for icy blue.
- Gothic version: black lace, dark red ribbon, bell flowers turned to bats.
- A page-width ribbon that doubles as a reading-progress bar.
