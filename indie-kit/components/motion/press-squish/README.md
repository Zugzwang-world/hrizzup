# Press squish
Pressing squashes an element flat and wide; letting go springs it back past rest and settles, on buttons, text or stickers.

## What it is
Tactile feedback for jelly buttons. While the pointer or Space key is down, the element sinks and squashes from its bottom edge. On release the transition uses an overshooting curve, so it bounces taller than normal once before resting.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-press-squish` - put on a `<button>` or `<a>` (anything that gets `:active`)
- `[data-ik-on]` - holds the pressed state (the demo's Replay button uses it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.3s to 0.9s | length of the springy release |
| `--ik-delay` | 0s to 0.2s | wait before the release |
| `--ik-ease` | any cubic-bezier with a y above 1 | the spring; try `cubic-bezier(0.3, 1.6, 0.5, 1)` for calmer |
| `--ik-scale` | 1.05 to 1.3 | horizontal stretch while pressed |
| `--ik-squash` | 0.6 to 0.95 | vertical squash while pressed |
| `--ik-distance` | 0px to 10px | sink distance |

Slots: any content; the press origin is the bottom centre.

## Behaviour
Pure CSS: `:active` applies a fast transform, and the return transition carries the spring. The demo script only presses all specimens for 320ms on Replay. Reduced motion: no movement, the element dims while pressed.

## Accessibility
Use real `<button>` elements so Space and Enter work; focus ring is visible. The squash is one short movement, nothing flashes.

## Remix ideas
- Chunky pixel keys that drop 4px with `steps(2)` and no spring.
- A soft pastel pillow button with a slower, gentler overshoot.
- A rubber-stamp press: squash plus a darker ink colour while pressed.
