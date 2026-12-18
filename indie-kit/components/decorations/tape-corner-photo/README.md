# Tape corner photo
A scrapbook photo held down by four translucent tape corners, with a washi strip and a handwritten caption; two corners peel on hover.

## What it is
A print stuck into a scrapbook: dark photo mount, four sticky-tape corners with torn edges, a scalloped washi strip along the top and a caption in marker handwriting. The demo picture is a lighthouse drawn with gradients and clip-path.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tape-corner-photo` - root `<figure>`, tilted a little
- `__print` - the dark mount that the tape sits on
- `__picture` - the photo (swap for an `<img>`)
- `__tape` with `--tl`, `--tr`, `--bl`, `--br` - the four corners
- `__caption` - handwriting block; `__washi` - the decorative strip

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | mount paper and caption colour |
| `--ik-tape`, `--ik-tape-edge` | tape and its torn edge |
| `--ik-washi`, `--ik-washi-stripe` | washi strip |
| `--ik-font` | caption font |
| `--ik-tilt` | resting angle |
| `--ik-peel-time` | peel speed |

Slots: the picture, heading and caption.

## Behaviour
No script. On hover or keyboard focus the page straightens and two corners lift. The lighthouse glow breathes slowly. Reduced motion switches both off.

## Accessibility
Focusable figure with a visible outline; picture described with `role="img"`; tape and washi are `aria-hidden`.

## Remix ideas
- Black photo-corner triangles on dark album pages with white-ink captions.
- Masking-tape squares with doodled hearts for a kawaii journal.
- Pin and string instead of tape for a detective's evidence board.
