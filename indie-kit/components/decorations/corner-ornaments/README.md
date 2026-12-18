# Corner ornaments
Four-corner decorations for boxes - zine brackets, curled flourishes, golden fleur and HUD ticks - one mask mirrored four ways.

## What it is
A content box with a decorative piece in each corner. You draw one corner as a small SVG mask; the component mirrors it into the other three. On hover or keyboard focus inside the box the corners step out 3px, as if the frame is breathing.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-corner-ornaments` - the box (bracket by default); holds the tokens
- `__corner` with `--tl`, `--tr`, `--bl`, `--br` - four `<i aria-hidden>` pieces
- `--bracket`, `--flourish`, `--fleur`, `--tech` - variants (shape and colour)
- `__title`, `__text`, `__link` - content
- `__sheet` - demo layout only

## Customise
| Token | Controls |
|---|---|
| `--ik-ink` | corner colour |
| `--ik-shape` | the top-left corner as an SVG mask (viewBox 0 0 40 40) |
| `--ik-size` | corner size |
| `--ik-inset` | distance from the box edge |
| `--ik-bg`, `--ik-fg` | box fill and text |
| `--ik-line` | hairline around the box |
| `--ik-pad` | inner padding |
| `--ik-font` | font stack |

Slots: title, text, link.

## Behaviour
CSS only. Hover or `:focus-within` nudges each corner outward over 0.3s; reduced motion removes the transition.

## Accessibility
Corners are `aria-hidden` and ignore pointer events. The link is a real anchor with a focus ring. Text contrast is high in all variants.

## Remix ideas
- Tiny ivy leaves creeping out of each corner for a garden journal.
- Photo-album paper corners holding a snapshot in place.
- Brass studs and a leather frame for a steampunk shop sign.
