# Rotating circular text
SVG text bent around a circle that spins slowly, with a counter-rotating inner ring, shown as a wall of club badges.

## What it is
Text on a circular `<textPath>` inside a group that CSS rotates forever. The big badge has two rings turning opposite ways around a frog face; two small stickers show single rings at other speeds.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-circular-text-rotating` - root and tokens
- `__badge` (`--big`, `--small`, `--pink`, `--blue`) - one sticker (a figure)
- `__svg`, `__disc`, `__ring` - drawing, background and dotted ring
- `__spin` (`--back`, `--fast`) - a rotating group holding a `__text` on a circular `<path>`
- `__face` - the centre art; `__bar`, `__pause` - the control

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-disc`, `--ik-pink`, `--ik-blue` | badge colours |
| `--ik-ring` | dotted ring |
| `--ik-text`, `--ik-text-2` | ring text colours |
| `--ik-spin` | seconds for one turn |

Slots: ring text and the centre drawing. `textLength` must equal the circle's circumference (2 times pi times the radius) so the words close the loop exactly; ids in `<defs>` must be unique per page.

## Behaviour
CSS keyframes rotate each ring; hovering a badge or pressing the button pauses them. Nothing is stored. With reduced motion everything stands still and the button is hidden.

## Accessibility
Each SVG has `role="img"` and an `aria-label` with its words, since curved text is hard to read aloud. The button has `aria-pressed` and a dashed focus ring.

## Remix ideas
- A gothic wax-seal medallion with Latin words and a slowly turning moon in the centre.
- A record-label stamp that spins like a vinyl disc with the title around the spindle hole.
- A pixel-art sticker sheet with chunky letters rotating in 8 steps instead of smoothly.
