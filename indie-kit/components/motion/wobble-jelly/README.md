# Wobble jelly
A squash-and-stretch jelly wobble loop with a little shear, anchored at the base, for any element.

## What it is
Add `ik-wobble-jelly` to any element and it jiggles like gelatin on a plate: squashed wide, stretched tall, then settling with smaller and smaller swings. The origin is the bottom edge, so it looks planted.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-wobble-jelly` - the animated element, any tag
- `--ik-i` - optional stagger index set on the element (`style="--ik-i:2"`)
- `[data-ik-pause]` - demo-only pause button wired by `script.js`

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 1.2s to 3s | one wobble cycle |
| `--ik-delay` | -1s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `ease-in-out`, `cubic-bezier(.3,1.6,.6,1)` | easing between poses |
| `--ik-scale` | 0.05 to 0.3 | squash and stretch strength |
| `--ik-angle` | 0deg to 8deg | sideways shear at the extremes |

Content slots: whatever element carries the class.

## Behaviour
One infinite CSS animation of `transform` (scale plus skew) with decaying poses. Stagger comes from `--ik-i`. `script.js` is demo-only and toggles `--ik-play` to pause. With reduced motion the element is left perfectly still.

## Accessibility
Text inside stays real text. Movement is a few percent of size and never flashes. `prefers-reduced-motion` removes it; the pause switch is a button with `aria-pressed`.

## Remix ideas
- Lower `--ik-scale` to 0.06 for a subtle idle on a mascot.
- Pair with a hover rule that sets `--ik-scale: 0.3` for a button that goes wild when touched.
- Use it on a row of candy-coloured nav tabs, staggered by `--ik-i`.
