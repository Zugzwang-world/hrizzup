# Ken Burns zoom and pan
A picture drifts and slowly zooms inside a clipped frame, back and forth forever, like a documentary slide.

## What it is
The slow-camera effect for still images. The frame clips; the picture inside scales up and slides a few percent, then eases back, on an endless alternating loop. Direction variants choose where the camera heads.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-kenburns-zoom-pan` - the frame (clips overflow; set its size or aspect ratio)
- `__pic` - the moving picture (an `<svg>`, `<img>` or any block that fills the frame)
- `__caption` - optional label that stays still
- `--pan-left`, `--up-right`, `--in` - direction variants (or set `--ik-dx` and `--ik-dy` yourself)
- `[data-ik-paused]` - freezes the drift

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 8s to 30s | one drift in one direction |
| `--ik-delay` | 0s to 5s | wait before drifting (negative values start mid-drift) |
| `--ik-ease` | any easing | easing curve |
| `--ik-scale` | 1.1 to 1.6 | final zoom |
| `--ik-distance` | 2% to 8% | pan distance |
| `--ik-dx`, `--ik-dy` | -1 to 1 | direction of the pan |

Keep `--ik-distance` smaller than half the zoom overscan (about `(scale - 1) * 50%`) so the picture never reveals the frame's edge.

## Behaviour
A single CSS animation of `transform: scale() translate()` on the picture, `alternate infinite`. The demo script only toggles the pause attribute. Reduced motion: no animation, the picture sits slightly zoomed in.

## Accessibility
Give the picture a text alternative (`role="img"` with `aria-label`, or `alt`). Because it moves continuously, keep a pause control nearby. It is slow and never flashes.

## Remix ideas
- A hero banner that drifts across a panoramic travel photo.
- Slow-motion zooms into a haunted-house illustration with a fog overlay.
- A "now playing" postcard rack where each card drifts in its own direction.
