# Sprite steps walk
Frame-by-frame pixel sprite walk cycle drawn entirely in CSS box-shadows and stepped with steps().

## What it is
A tiny animation engine for pixel art with no image files. The sprite sheet is one 1-pixel element whose `box-shadow` paints every pixel of every frame side by side; the root is a window exactly one frame wide, and the sheet slides left in hard steps so only one frame shows at a time. Three characters come with it: a cat, a robot and a ghost, plus `--flip` and `--run` modifiers.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sprite-steps-walk` - the frame window (12 x 12 art pixels), clips the sheet
- `.ik-sprite-steps-walk__sheet` - the strip that slides; its `::before` holds the art as a box-shadow list
- `--critter`, `--robot`, `--ghost` - characters (art and palette)
- `--flip` - mirror to walk the other way; `--run` - faster cycle
- `--ik-i` - optional stagger index set in the markup
- `[data-ik-pause]` - demo-only pause button

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-px` | 4px to 16px | size of one art pixel (frame = 12 x this) |
| `--ik-duration` | 0.3s to 1.5s | one full cycle |
| `--ik-delay` | -1s to 0s | offset per `--ik-i` step |
| `--ik-ease` | `steps(4, end)` | must be `steps(frames, end)` |
| `--ik-frames` | 2 to 8 | frames in the sheet |
| `--ik-c1` to `--ik-c4` | any colours | outline, body, accent, eyes |

To draw your own sprite: each pixel is `Xem Yem 0 colour`, where X = frame x 12 + column, Y = row, and the `em` is one art pixel (the sheet sets `font-size: var(--ik-px)`).

## Behaviour
Pure CSS: one animation moves the sheet with `transform: translateX` from 0 to -100% in `steps(4, end)`. The demo's ground strip scrolls in step with it (demo only). `script.js` is demo-only (pause). Reduced motion stops on the first frame, a standing pose.

## Accessibility
Each sprite is `role="img"` with a text label, since it is only a picture. Movement is in place and small. Reduced motion shows a still frame; nothing flashes.

## Remix ideas
- A pixel hero who walks along the bottom of a game-blog's header.
- Swap the palette tokens to turn the cat into a grey-and-black spooky cat for a gothic page.
- A "loading" runner built from two frames and `--ik-duration: 0.3s`.
