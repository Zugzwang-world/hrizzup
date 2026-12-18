# Morph blob
A clip-path that slowly morphs any picture, heading or button between three blobby outlines.

## What it is
An organic shape-shifter you can drop on any element. The element is cut to a 32-point polygon and the polygon glides between three outlines, with a faint swell as it goes. Because it only changes `clip-path` and `transform`, it works the same on a drawn picture, a heading's coloured shape or a button. The demo shows a painted pond, a heading blob, a link and two stickers, all out of step with each other.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-morph-blob` - the element being clipped (give it a background; the clip makes the shape)
- `--ik-i` - a number in the markup that offsets the loop so blobs do not move together
- `[data-ik-paused]` - set by the demo's switch

Keep text well inside the middle 60% of the element: the outlines pull in to about 30% from the box centre in places.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 6s to 30s | time for the full tour |
| `--ik-delay` | 0s to 5s | extra start offset |
| `--ik-ease` | `ease-in-out`, `linear` | easing between outlines |
| `--ik-scale` | 1 to 1.12 | swell; 1 turns it off |

To change the shapes, replace the three `polygon()` values in `@keyframes ik-morph-blob-morph` (and the first one on `.ik-morph-blob`). They must keep the same number of points so the browser can interpolate them.

## Behaviour
CSS only, looping. The demo script wires the "hold still" switch to `data-ik-paused`. Nothing is stored. With reduced motion the blob stays on its first outline and does not swell.

## Accessibility
`clip-path` also cuts off outlines and shadows at the element's edge, so blob links need a visible focus change that stays inside the shape (the demo darkens the fill and underlines the text). Decorative stickers are `aria-hidden`. Movement is slow and never flashes.

## Remix ideas
- Profile photo that breathes inside a soft blob frame on a cottagecore about page.
- A dreamcore "enter" button whose outline never repeats.
- Pastel jelly-shaped tags for a blog's category list, each with its own `--ik-i`.
