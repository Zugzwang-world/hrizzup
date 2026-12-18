# Bounce squash loop
A bouncing loop with squash on landing and stretch on take-off, for logos, dots, stickers and buttons.

## What it is
Gravity for page furniture. `ik-bounce-squash-loop` drops an element from its peak, flattens it at the floor, stretches it as it launches and eases it back up. The rest position is the floor: place the element where it should land and it hops upward from there. The pivot is the bottom edge so the squash looks planted.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bounce-squash-loop` - the bouncing element, resting on its floor
- `--high` and `--low` - taller and shorter variants
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.6s to 2s | one full bounce (shorter for low hops) |
| `--ik-delay` | -1s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `linear` (keep) | easing is built into the keyframes |
| `--ik-distance` | 20px to 160px | bounce height |
| `--ik-scale` | 0.05 to 0.35 | squash strength at the floor |

Content slots: a floor line or shadow drawn by your page.

## Behaviour
One infinite `transform` animation with its own timing curve for each phase: accelerate in the fall, quick squash, stretched launch, decelerate on the way up. `script.js` is demo-only (pause). Reduced motion removes the bounce.

## Accessibility
Movement stays within the element's own column, no flashing. Interactive elements (buttons) can still be activated while moving, so use `--low` for them. Reduced motion stops the loop.

## Remix ideas
- A bouncing loading dot trio for a "page is warming up" message, staggered by `--ik-i`.
- A logo that hops once per visit by setting the animation to a finite count.
- A pixel-art slime mascot with `--ik-scale: 0.3` that bounces beside a blog title.
