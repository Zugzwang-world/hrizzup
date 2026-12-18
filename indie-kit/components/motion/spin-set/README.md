# Spin set
A continuous rotation set with slow, fast, stepped and reverse variants for gears, badges, pinwheels and icons.

## What it is
One class, four speeds of turning. `ik-spin-set` is the base (a steady 8 second turn); add a modifier for the flavour: `--slow` for machinery, `--fast` for pinwheels, `--steps` for a ticking, clockwork feel, `--reverse` to turn the other way.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spin-set` - the rotating element (any element, SVG included)
- `.ik-spin-set--slow`, `--fast`, `--steps`, `--reverse` - variants, combinable
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.5s to 30s | time per turn |
| `--ik-delay` | -3s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `linear`, `steps(12, end)` | smooth or ticking |
| `--ik-angle` | 90deg to 720deg | rotation per cycle (360deg loops seamlessly) |
| `--ik-direction` | `normal`, `reverse`, `alternate` | which way it turns |

Content slots: whatever you put the class on.

## Behaviour
One infinite `transform: rotate` animation. Variants only change tokens. The pivot is the element's centre. `script.js` is demo-only and toggles `--ik-play`. Under reduced motion nothing spins.

## Accessibility
Real content inside a spinner stays readable when still. Nothing flashes: the fast variant is a smooth turn, not a blink. `prefers-reduced-motion` stops it.

## Remix ideas
- A record-player platter for a music page: a vinyl SVG with `--slow`.
- Radar sweep for a spooky page: a conic-gradient circle with `--ik-duration: 4s`.
- A loading star made of emoji that turns in `--steps` ticks.
