# Line art draw-on
SVG line drawings that draw themselves stroke by stroke, in the order you number them, for sketches, underlines and hand-drawn frames.

## What it is
A one-shot reveal for line work. Put `ik-line-art-draw-on` on an `<svg>` (or a `<g>`); every `path`, `line`, `polyline`, `circle`, `ellipse` and `rect` inside draws itself from start to end, one after another. The demo shows a cottage drawn in nine strokes, a scribbled double underline beneath a heading and a hand-drawn frame that closes around a link. Replay draws them again.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-line-art-draw-on` - the svg or group; also sets stroke colour, weight and round ends
- shapes inside - each needs `pathLength="1"` so the dash maths works for any length
- `--ik-i` - on each shape, its place in the drawing order (0, 1, 2...)

This is the one motion in the set that animates `stroke-dashoffset`, an SVG paint property, because a line cannot be drawn on with transforms.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 0.3s to 3s (default 0.55s) | time to draw one stroke |
| `--ik-delay` | 0s to 2s | wait before the first stroke |
| `--ik-ease` | `ease-in-out`, `linear` | easing of each stroke |
| `--ik-stagger` | 0.05s to 1.5s (default 0.08s) | gap between one stroke starting and the next |
| `--ik-stroke` | any colour | line colour |
| `--ik-weight` | 1 to 8 | line thickness (in the drawing's own units, so it scales with the SVG) |

Slots: the SVG contents. Keep fills off, or give filled parts their own fade.

## Behaviour
CSS only; the strokes end fully drawn, which is the natural resting state. The demo's replay button takes the class off and puts it back to restart the drawing. Nothing is stored. With reduced motion the whole drawing fades in over 0.3 seconds with no drawing.

## Accessibility
Give a meaningful drawing `role="img"` and a label; mark ornamental lines `aria-hidden`. Links with a drawn frame stay real links with their own focus outline. No flashing.

## Remix ideas
- Chalk-white strokes on a green chalkboard for a classroom-style links page.
- Pencil-grey scribbles with a wobbly ease for a sketchbook diary entry.
- A neon-pink outline drawn around a "now playing" box on a cyber page.
