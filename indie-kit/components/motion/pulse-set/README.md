# Pulse set
A scale pulse set with heartbeat, slow breathing and expanding ping ring variants for any element.

## What it is
Three kinds of throb under one class. `ik-pulse-set--heart` does a double beat then rests; `--breathe` swells and fades slowly like a sleeping light; `--ping` leaves the element alone and sends a ring outward from it, like a "live" or "online" dot.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pulse-set` - base, always combined with one variant
- `--heart`, `--breathe` - animate the element's own scale (and opacity for breathing)
- `--ping` - animates a `::after` ring that copies the element's `border-radius`
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | heart 0.8s to 1.6s; breathe 3s to 7s; ping 1.2s to 3s | one beat |
| `--ik-delay` | -2s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `ease-in-out`, `ease-out` | easing |
| `--ik-scale` | heart 1.1 to 1.3; breathe 1.03 to 1.1; ping 1.6 to 3 | peak size |
| `--ik-ring-color` | any colour | the ping ring |

## Behaviour
Pure CSS keyframes, all transform and opacity. The heart beat keyframes hold the element still for 30% of the cycle, which reads as a rest. `script.js` is demo-only (pause). Reduced motion removes the beat, the breath and the ring.

## Accessibility
No more than one beat per second and a half, nothing flashes. A "live" status should also be stated in text, which the demo button does. Reduced motion turns it all off.

## Remix ideas
- A "now playing" dot with a green ping ring on a radio page.
- A candle-warm breathing glow behind a shrine photo.
- A pastel kawaii heart that beats beside a "made with love" footer line.
