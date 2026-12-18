# Hover jiggle
A quick jiggle on hover, or a springy full turn with the --turn modifier; stagger a sheet of stickers with --ik-i.

## What it is
The "poke it and it wriggles" reaction for stickers, buttons and headings. The default hops and rocks left and right and settles; `--turn` spins once all the way round with a little wind-up and overshoot. Both finish exactly where they started.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-jiggle` - put on any element
- `.ik-hover-jiggle--turn` - optional: quick full turn instead of a wiggle
- `style="--ik-i: N"` - optional stagger index; each step adds 0.07s of delay
- `[data-ik-on]` - plays the animation without hovering (the demo's Replay button sets it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.35s to 1s | length of one jiggle |
| `--ik-delay` | 0s to 0.5s | wait before it starts |
| `--ik-ease` | any easing | easing of the wiggle |
| `--ik-angle` | 4deg to 20deg | swing |
| `--ik-distance` | 0px to 12px | hop height |
| `--ik-scale` | 1 to 1.25 | peak scale |

Slots: the element's content; `--ik-i` per element for stagger.

## Behaviour
CSS keyframes on `transform`, started by `:hover`, `:focus-visible` or `[data-ik-on]`, one iteration, ending at rest. The demo script sets `data-ik-on` on every specimen for 1.6 seconds when Replay is pressed. Reduced motion: a short dip in opacity instead of any movement.

## Accessibility
Keyboard focus triggers it too; add `tabindex="0"` to non-interactive stickers. No flashing, one short play per trigger.

## Remix ideas
- Pixel-art mascots that jiggle in 4-frame steps with `steps(4)`.
- A spooky version: slow, small angle, with a green drop-shadow glow.
- Navigation icons that wiggle in a staggered wave when the menu opens.
