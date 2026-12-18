# Swaying vine dividers
Three animated vine dividers that replace the old looping vine GIFs, in pure SVG and CSS.

## What it is
Animated section dividers: ivy that draws itself across the page and then fades, a row of hanging strands swinging from a rail, and a thorny rose stem that a ladybird walks along in laps. No image files, so the colours and speeds are tokens.

## Seen on
[pixelsafari.neocities.org](https://pixelsafari.neocities.org/): animated vine GIFs between sections. Ours is an original rebuild of the idea, with our own drawing.

## Anatomy
- `.ik-swaying-vine-dividers` - root on each divider, with `--grow`, `--hang` or `--crawl`
- `__stem`, `__curl`, `__rail` - the lines; `__leaf`, `__blade`, `__vein` - one leaf
- `__draw`, `__pop` - the parts of the grow variant that animate
- `__strand`, `__bud` - one hanging strand and its bud
- `__bug`, `__rose`, `__thorn` - the crawl variant

## Customise
| Token | Controls |
|---|---|
| `--ik-vine`, `--ik-vine-dark` | stems, rail and thorns |
| `--ik-leaf`, `--ik-leaf-vein` | leaves |
| `--ik-bloom` | buds and roses |
| `--ik-bug` | ladybird |
| `--ik-grow-time`, `--ik-sway-time`, `--ik-crawl-time` | speeds |

Slot: each divider's `aria-label`.

## Behaviour
CSS keyframes only. The ivy draws with a dashed stroke and each leaf pops after its turn; strands swing as pendulums at different speeds; the ladybird follows a keyframe path computed to match the stem. With reduced motion everything stands still, with the ivy fully grown.

## Accessibility
Labelled images, no tab stops, nothing flashes. Motion stops when the visitor prefers reduced motion.

## Remix ideas
- Neon cyber vines in magenta and cyan with a glowing data pulse running along them.
- Autumn version: leaves turn orange and drift off the vine one by one.
- Replace the ladybird with a snail that leaves a faint trail.
