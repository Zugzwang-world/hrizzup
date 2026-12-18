# Hover lift with a hard shadow
Any element lifts up-left on hover while a hard, blur-free shadow grows behind it; pressing drops it back down.

## What it is
A zine-style hover: stickers, headings, buttons and photo cards rise off the page by a few pixels and cast a crisp offset shadow, as if cut from card. It uses `filter: drop-shadow` so the shadow follows the real shape, including transparent SVG art and text.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-lift-shadow` - put this class on any element; it carries the tokens
- `[data-ik-on]` - optional attribute that holds the lifted state (the demo's switch sets it)
- Demo-only: `.ik-demo__grid`, `.ik-demo__cell`, `.ik-demo__hold`

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.1s to 0.4s | how long the lift takes |
| `--ik-delay` | 0s to 0.3s | wait before the lift starts |
| `--ik-ease` | any cubic-bezier | easing; the default overshoots slightly |
| `--ik-distance` | 3px to 14px | how far it lifts and how much the shadow grows |
| `--ik-shadow-color` | any colour | the hard shadow |
| `--ik-rest-offset` | 0px to 4px | shadow offset at rest |

Slots: whatever element you put the class on.

## Behaviour
Pure CSS transitions on `transform` and `filter`, triggered by `:hover`, `:focus-visible` and `[data-ik-on]`. `:active` snaps it back down. The demo script only wires the "Hold the lift" switch. Reduced motion: no movement, the shadow grows a little with a short fade.

## Accessibility
Keyboard focus triggers the same lift; give non-link elements `tabindex="0"` if they should be focusable. Nothing flashes.

## Remix ideas
- Colour the shadow in a second brand colour and use a tiny rest offset for a risograph print look.
- Raise `--ik-distance` and tilt slightly for a chunky arcade-button feel.
- Swap the hard shadow for a pixel-stepped one by using `--ik-ease: steps(3, end)`.
