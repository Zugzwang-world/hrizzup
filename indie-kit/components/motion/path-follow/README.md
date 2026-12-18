# Path follow
Any element travels a closed route (figure eight, oval or wavy loop) using only a spinning angle and CSS trigonometry.

## What it is
A way to send a sticker, heading or button around a drawn route without a path file or a script. A registered custom property `--ik-t` spins from 0 to 360 degrees, and `transform` is computed from `sin()` and `cos()` of it. The element is offset from wherever it naturally sits, so put its resting spot at the middle of the route. The demo draws each route as a dashed SVG under the traveller; three bees follow the figure eight in a conga line using `--ik-i`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-path-follow` - the traveller; default route is an oval
- `.ik-path-follow--eight`, `--oval`, `--wave` - the route (the wave loop is a 1 by 3 Lissajous curve)
- `--ik-t` - the animated angle (registered with `@property`, so browsers can interpolate it)
- `--ik-i` - a number in the markup that spaces travellers along the route (one sixth of a lap each)

To draw a matching route, plot `x = w * cos(t)` and `y = h * sin(t)` (or `sin(2t)`, `sin(3t)`) for t from 0 to 360 degrees.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 3s to 30s | time for one lap |
| `--ik-delay` | 0s to 5s | extra start offset |
| `--ik-ease` | `linear`, `ease-in-out` | easing of the lap; `linear` keeps a steady pace |
| `--ik-w` | 1em to 12em | half the route's width |
| `--ik-h` | 1em to 12em | half the route's height |

Slots: any element; the variant class; `--ik-i`.

The route's radii are in `em` of the traveller's own font size. If you enlarge a traveller's text, divide `--ik-w` and `--ik-h` by the same factor, or the route grows with it.

## Behaviour
CSS only, looping forever. The demo script just wires the pause switch to `data-ik-paused`. Browsers without `@property` support leave the traveller at the route's start instead of jumping. With reduced motion the traveller rests at the start of its route.

## Accessibility
A travelling link or button stays focusable, though a moving target is harder to hit, so keep the pause switch (or stop on hover) for anything clickable. Duplicate decorative travellers are `aria-hidden`. No flashing.

## Remix ideas
- A paper aeroplane circling a "contact me" heading on a stationery page.
- Planets on oval orbits with different `--ik-duration` values for a space shrine.
- A ghost sticker drifting a wavy loop around a spooky guestbook link.
