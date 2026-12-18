# Sway pendulum
A hanging sign swaying from a pin with pendulum easing, for signs, headings, tags and pictures.

## What it is
Put `ik-sway-pendulum` on a hanging thing and it swings back and forth around its top pivot. The sine-like easing slows at each end and speeds through the middle, the way a real hanging object moves. Draw the rope inside the element (the demo uses a pseudo-element) so it swings with the sign.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sway-pendulum` - the swinging element; its top centre is the pivot
- `.ik-sway-pendulum--slow` - heavier, slower variant
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 2s to 6s | one swing from one side to the other |
| `--ik-delay` | -1.5s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `cubic-bezier(.37,0,.63,1)` | easing; keep sine-like |
| `--ik-angle` | 2deg to 15deg | swing each side of vertical |
| `--ik-origin` | `50% 0`, `20% 0` | where it hangs from |

Content slots: the hanging content and its rope or chain.

## Behaviour
One infinite alternating CSS animation of `transform: rotate`. Longer ropes feel better with a longer duration and a smaller angle. `script.js` is demo-only and toggles `--ik-play`. With reduced motion the sign hangs straight and still.

## Accessibility
Text stays real text and readable at the extremes (the angle is small). Nothing flashes. Reduced motion removes the swing; the pause button has `aria-pressed`.

## Remix ideas
- A pirate-flag shop banner on rusty chains for a game page.
- A row of paper-snowflake ornaments with staggered `--ik-i` and long, small swings.
- Set `--ik-origin: 100% 0` and a bigger angle for a door sign hinged at one corner.
