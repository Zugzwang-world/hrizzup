# Hover tilt in 3D
Perspective tilt on hover in pure CSS: left, right, up, down, four-corner follow and a card flip.

## What it is
Put `.ik-hover-tilt-3d` on any element and add a variant. On hover or focus it swings into 3D perspective. `--follow` fakes pointer tracking with four invisible corner zones and `:has()`, so the card leans toward whichever corner you touch, with no JavaScript.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-tilt-3d` - root, goes on any element
- `--left`, `--right`, `--up`, `--down` - tilt direction variants
- `--follow` - holds four `__zone` children (`--tl`, `--tr`, `--bl`, `--br`)
- `--flip` - holds two `__face` children, the second with `__face--back`
- `[data-ik-on]` - holds the tilted state (the demo switch sets it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.2s to 0.8s | how long the tilt takes |
| `--ik-delay` | 0s to 0.3s | wait before it starts |
| `--ik-ease` | any cubic-bezier | easing curve |
| `--ik-angle` | 6deg to 30deg | tilt amount |
| `--ik-scale` | 1 to 1.12 | scale while tilted |
| `--ik-perspective` | 300px to 1200px | perspective depth |

Slots: the content of the element, plus the two faces of a flip card.

## Behaviour
CSS transitions on `transform` only. Variants set the target angles in `--ik-hx` and `--ik-hy`. The demo script only wires the hold switch. Reduced motion: no rotation; elements brighten, and flip cards cross-fade between faces.

## Accessibility
`:focus-visible` triggers the same tilt (use `tabindex="0"` on non-links). The four zones are empty and add nothing for screen readers. They do sit over the card, so skip `--follow` on elements that hold links.

## Remix ideas
- A tilting trading-card binder for a collector's page.
- Chunky pixel-art cartridges that flip to show their back label.
- A low-perspective, small-angle version for a calm portfolio grid.
