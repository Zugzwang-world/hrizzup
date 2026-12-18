# Framed picture buttons
Three hand-drawn pictures in different frames hang on a wall by cords; each is a link with a caption and swings when hovered.

## What it is
A tiny, friendly entrance: instead of a menu bar, three framed pictures (a computer, a pocket music player, a sprig of leaves) hang on a papered wall. Each picture is a link with a caption beneath; the one you are on is marked, and a brass plaque names it.

## Seen on
- [aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org/): three framed picture buttons with captions (a computer, a music player and leaves).

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-framed-picture-buttons` - root nav; `__title`, `__sub`
- `__wall` - the list; `__slot` - one hanging item (cords are its `::before`, the nail its `::after`)
- `__frame` - the link, with variants `--gilt`, `--wood`, `--oval`; `__art` - inline SVG picture
- `__caption` - label under the frame; `__plaque` - the "looking at" line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ink` | font and text/border colour |
| `--ik-card` | caption background |
| `--ik-string` | cord colour |
| `--ik-gilt-a`, `--ik-gilt-b` | gold frame |
| `--ik-wood-a`, `--ik-wood-b` | wood frame |
| `--ik-oval` | oval frame |
| `--ik-size` | frame width |
| `--ik-swing` | swing time |

Slots: the SVG pictures, captions, and how many frames hang.

## Behaviour
Hover or keyboard focus swings the frame once on its nail. Clicking (demo only) moves the current state and updates the plaque. Nothing is stored. Reduced motion stops the swing.

## Accessibility
Frames are links whose names come from the caption text; the SVGs are `aria-hidden`. Focus shows a thick white-and-dark ring. The wall wraps to a stack on narrow screens.

## Remix ideas
- Planet portraits in round metal frames on a starfield wall.
- Polaroids pinned with tape on a corkboard.
- Pixel-art screens in chunky plastic bezels on a desk shelf.
