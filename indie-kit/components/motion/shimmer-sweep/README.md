# Shimmer sweep
A diagonal shine that sweeps across badges, buttons, plates and pictures, then rests before the next pass.

## What it is
The glint on a gold medal. `ik-shimmer-sweep` adds a soft slanted band of light that travels across the element and then waits, so it catches the eye without nagging. It needs an element that can hold a pseudo-element (a `div`, `button`, `h2`, `span`), not the root of an `<svg>`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-shimmer-sweep` - the element that gets the shine; it becomes `position: relative; overflow: hidden`
- `::after` - the moving band, animated with `transform` only
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 2s to 6s | sweep plus resting time |
| `--ik-delay` | -2s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `ease-in-out`, `linear` | easing of the pass |
| `--ik-angle` | -35deg to -10deg (or positive for the other lean) | slant of the band |
| `--ik-shine` | any rgba | brightness and tint of the glint |

Content slots: whatever the element holds.

## Behaviour
A single CSS animation moves the band from off the left edge to off the right in the first 45% of the cycle and holds still after that. Clipping is by the element's own `overflow: hidden`, so round badges stay round. `script.js` is demo-only (pause). Reduced motion removes the band.

## Accessibility
The band is decorative (`pointer-events: none`), covers no text for more than a moment, and uses a soft gradient. It is a slow passing highlight rather than a flash. Reduced motion hides it.

## Remix ideas
- A holographic trading-card frame with a rainbow `--ik-shine`.
- A "premium" ribbon on a pricing page with a slim, fast, steep band.
- A frosted-glass nav button with a faint white shine every five seconds.
