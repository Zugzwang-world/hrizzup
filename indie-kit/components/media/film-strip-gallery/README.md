# Film strip gallery
A horizontal strip of 35mm-style frames with sprocket holes; click a frame to print it large, or switch the roll to black and white.

## What it is
A photo gallery staged as a contact sheet: a big "print" on top and a scrolling film strip beneath, edge numbers in amber, captions in italic.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-film-strip-gallery` - root with tokens
- `__head` with `__title` and `__mono` (b&w toggle)
- `__viewer` with `__print` (the enlarged picture) and `__cap` (caption)
- `__rail` with two `__arrow` buttons and `__strip` (the scrolling film)
- `__cell` > `__frame` (a button holding one SVG) and `__no` (edge number)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | caption and edge-print fonts |
| `--ik-film` | film base colour |
| `--ik-hole` | sprocket hole colour |
| `--ik-edge-print` | edge numbers and selected outline |
| `--ik-paper`, `--ik-ink` | contact sheet paper and text |
| `--ik-frame-w` | width of each frame |
| `--ik-width` | maximum width |

Slots: each frame's SVG (swap for an `<img>`), its `data-caption`, the edge number, the title.

## Behaviour
Clicking a frame clones its picture into the print area and shows its caption. Arrow keys move between frames when one has focus; the arrow buttons scroll the strip. The b&w switch applies a greyscale filter. Nothing is stored. Reduced motion makes scrolling and fades instant.

## Accessibility
Frames are buttons; the selected one has `aria-current`. Each picture carries a text description and the caption is announced politely. Strip scrolls by keyboard and pointer.

## Remix ideas
- A Snapshot-border lightbox with handwriting captions on the white strip.
- A cinema reel with warm tungsten glow and a flickering projector beam.
- A medical X-ray light box with blue-white back-lighting and clip labels.
