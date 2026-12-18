# Big banners: clique and chatroom
Two large linked pictures, one for a clique webring and one for a doodle-chat page, taped to paper cards.

## What it is
Instead of tiny buttons, this shows your two community links as big banners you can actually see: a spinning ring of friends for the clique, and a sketch pad that draws itself for the doodle chat. Each has a one-line caption. Hovering or focusing a banner speeds the ring up and prints its destination under the cards.

## Seen on
Inspired by the large linked images for a clique webring and a drawing-chat page on [caitsith.neocities.org](https://caitsith.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-big-banner-clique-and-chatroom` - root and tokens
- `__title`, `__row` - heading and the two-column grid
- `__item` (`--ring`, `--room`) - a taped card holding a `__banner` link (inline SVG) and a `__cap` caption
- `__orbit` - the spinning ring; `__scrib` - the self-drawing doodle strokes
- `__hint` - the line that reports the banner's destination

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-ink`, `--ik-paper` | text and card colours |
| `--ik-accent` | heading and focus outline |
| `--ik-tape` | the tape on each card |
| `--ik-border` | card and banner border |
| `--ik-tilt` | hover tilt angle |
| `--ik-draw-time` | length of the doodle loop |

Slots: each banner (inline SVG or an `img`), caption and `href`, the heading and the hint line.

## Behaviour
CSS spins the ring and loops the doodles; hover quickens the ring and tilts the banner. The script only updates the hint line on hover and focus. Nothing is stored. Reduced motion stops the spin, the drawing and the tilt transition, showing the doodles complete.

## Accessibility
Banners are links described by their captions; the SVG art is hidden from screen readers. The hint is decorative duplication of the caption. Nothing flashes.

## Remix ideas
- Cinema-poster style banners with a tear-off ticket underneath.
- Stained-glass windows for a gothic site.
- Postage stamps with perforated edges and postmarks.
