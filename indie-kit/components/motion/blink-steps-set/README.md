# Blink steps set
Hard stepped blinking at safe rates with slow, fast, double-blink and caret variants.

## What it is
The `<blink>` tag, tamed. `ik-blink-steps-set` toggles an element between fully visible and fully hidden with no fade, the way 1990s pages did, but with periods that never go faster than 2 blinks a second. Variants: `--slow` (1s), `--fast` (0.5s), `--double` (blink, blink, rest) and `--caret` (a terminal cursor).

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-blink-steps-set` - base blinking element
- `--slow`, `--fast`, `--double`, `--caret` - variants that only set the duration (and the pattern for `--double`)
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.4s to 2.5s (never faster) | one on-off cycle |
| `--ik-delay` | -1s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `steps(1, end)` | hard cut; `ease-in-out` would fade instead |
| `--ik-on`, `--ik-off` | 1 and 0 (or 0.2) | opacity when lit and when dark |
| `--ik-count` | `infinite`, `5` | how many cycles to run |

Content slots: a small element (a "NEW!", a dot, a caret, a short word).

## Behaviour
One infinite CSS animation of `opacity` between 1 and 0. The `--double` variant is a longer keyframe set with two quick blinks and a rest, still at most two blinks in any second. `script.js` is demo-only (pause). With reduced motion the element simply stays visible.

## Accessibility
Blinking is limited to under three times a second and to small elements, in line with the flash rule. Content that blinks should also be understandable when still. Reduced motion shows it steadily; text blinking off and on is never the only way information is shown.

## Remix ideas
- A "NEW!" starburst next to each fresh update on a changelog.
- A "now recording" dot on a webcam shrine, set to `--fast`.
- A fake terminal guestbook form using only the caret variant.
