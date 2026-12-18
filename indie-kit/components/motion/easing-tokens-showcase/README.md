# Easing tokens showcase
The kit's six easing curves as copyable --ik-ease tokens, shown as dots racing the same distance, and testable on a sticker, heading and link.

## What it is
A reference sheet you can feel. Six numbered dots run out and back along their lanes in the same time, each with a different easing, so the differences between a steady glide, a swift landing, a smooth start and stop, an overshoot, a spring and a stepped hop are obvious. Beside each lane a small drawing plots its curve and a button copies the token. At the bottom, pick any curve and watch a star sticker, a heading and a link run with it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-easing-tokens-showcase` - any element that races; declares the six named curves and runs out and back
- `--linear`, `--swift`, `--smooth`, `--back`, `--spring`, `--steps` - modifier classes that set `--ik-ease` from the matching named token
- `--ik-ease` - may also be set on the element or any ancestor (the keyframes read it with an `ease` fallback)
- demo pieces: lanes with a curve drawing, a copy button and a track; a chooser (radio group) and three test boxes

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 1.5s to 8s | one out-and-back run |
| `--ik-delay` | 0s to 3s | extra start offset |
| `--ik-ease` | any timing function | the easing of each leg |
| `--ik-distance` | 4em to 100% of the track | how far the item runs (the demo uses `100cqw` minus the item's width) |
| `--ik-ease-linear` | `linear` | constant speed |
| `--ik-ease-swift` | `cubic-bezier(0.22, 1, 0.36, 1)` | fast start, long soft landing |
| `--ik-ease-smooth` | `cubic-bezier(0.65, 0, 0.35, 1)` | gentle at both ends |
| `--ik-ease-back` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | overshoots then settles |
| `--ik-ease-spring` | a `linear()` list of 21 samples | bounces around the finish |
| `--ik-ease-steps` | `steps(6, end)` | six chunky hops |

The other motions in this kit take their `--ik-ease` from these same values.

## Behaviour
Each racer runs `translateX` out, rests, and returns, applying its easing to each leg. The demo script restarts the race (class off, class on), pauses it, copies a token (clipboard, with a text-selection fallback), and swaps the modifier class on the three test items. Nothing is stored. With reduced motion nothing runs and the dots sit on the start line.

## Accessibility
Copy buttons have labels and announce the result in their own text; the curve drawings and dots are decorative. The chooser is a real radio group. The runs are slow, one at a time per lane, and never flash.

## Remix ideas
- A "feel guide" page for a design diary where each curve has a short essay beside its lane.
- Neon dots on a dark track for a cyber page's settings screen.
- Add your own house curve as a seventh lane and use it for every hover on the site.
