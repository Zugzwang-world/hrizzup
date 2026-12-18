# Orbit around
Small items orbiting a centre element: moons round a planet, sparks round a heading, dots round a button.

## What it is
A container with a still centre and any number of small `__item` children that circle it. The items are spaced evenly by their `--ik-i` index (0, 1, 2...) and stay upright as they go round, so a star keeps its points up and a heart never turns upside down. Use it on a picture, a heading, a button, a logo.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-orbit-around` - the root, a square area with the centre content in its middle
- `.ik-orbit-around__item` - one orbiting thing (style it yourself: a dot, a CSS shape, an SVG)
- `--wide`, `--tight`, `--slow` - size and speed variants that also set `--ik-count`
- `--ik-i` - each item's index, set in the markup, which also sets its starting position
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 3s to 20s | one lap |
| `--ik-delay` | -5s to 0s | shifts every item's starting point round the circle |
| `--ik-ease` | `linear` | keep linear for a steady orbit |
| `--ik-distance` | 30px to 160px | orbit radius |
| `--ik-size` | 120px to 320px | area the root occupies |
| `--ik-item` | 8px to 32px | size of each item |
| `--ik-count` | 1 to 8 | number of items; must match the markup |

Content slots: the centre element, and the item shapes.

## Behaviour
Each item animates `rotate(a) translateX(d) rotate(-a)` once round, which is how a circle is drawn with transforms alone. The start offset is `duration x index / count`, from the markup only. `script.js` is demo-only (pause). Reduced motion stops the lap and parks the items evenly round the centre.

## Accessibility
The orbiters are decorative: give them no text, so screen readers skip them. The centre stays put and interactive. Nothing flashes. Reduced motion removes the movement while keeping the picture.

## Remix ideas
- A cottagecore flower with butterflies circling it, using SVG items.
- An "online" avatar with a ring of tiny hearts for a fan page.
- A retro atom diagram for a science-class diary, with three electrons on `--tight`.
