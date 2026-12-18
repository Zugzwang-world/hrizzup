# Glitch jump cuts
A stepped jump-cut glitch for any box, heading or picture: two short bursts of tearing, sideways jolts and colour splits per loop, calm in between.

## What it is
A damaged-tape twitch you can put on anything. Most of the loop the element is untouched; twice per loop it jumps through a handful of hard frames: shoved sideways and sheared, a thin horizontal strip cut out, fringed with a pink and a cyan copy of itself and shifted around the colour wheel. Because every frame is a hard step (no blending), it reads as a cut. The demo is a found-footage tape deck: a drawn street picture, a heading and a link, each out of step with the others.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-glitch-jump-cuts` - the element that glitches (`transform`, `clip-path` and `filter` only)
- `--ik-i` - number in the markup that shifts the loop so neighbours glitch at different moments
- `[data-ik-paused]` - set by the demo switch

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 2s to 10s | the whole loop; longer means rarer glitches |
| `--ik-delay` | 0s to 3s | extra start offset |
| `--ik-ease` | `steps(1, end)` | timing between frames; hard cuts by default |
| `--ik-distance` | 2px to 24px | sideways jolt and colour-split size |
| `--ik-angle` | 0deg to 15deg | shear of the jolted frames |
| `--ik-split-a`, `--ik-split-b` | any colours | the two colour-split fringes |

Slots: the content of the element.

## Behaviour
CSS only. Rest frames cover most of the loop; glitch frames sit at about 8 to 12 percent and 55 to 59 percent of it. The demo script's "Rewind" restarts every loop so the next burst comes within a second, and the switch pauses them. Nothing is stored. With reduced motion nothing glitches.

## Accessibility
Frames change position, tilt and colour fringes; they never flash brightness, and only a thin strip (under a tenth of the height) is cut away at a time. Each element glitches in two bursts per loop at most, and a loop is a few seconds long. Real text stays real text in the DOM, and links keep their focus outline. A pause switch is offered in the demo.

## Remix ideas
- A haunted-VHS hero heading on a spooky page that glitches once every ten seconds (raise `--ik-duration`).
- Neon green and magenta fringes on a terminal-styled error box.
- Hand-picked photos on a scene-kid gallery with tight, small jolts (lower `--ik-distance`).
