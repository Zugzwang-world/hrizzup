# Polaroid stack
A pile of tilted instant photos with handwritten captions: tuck the top one to the back, or fan them all out.

## What it is
A photo pile on a corkboard. Each print is a white-bordered card with a drawn picture and a scribbled caption. Clicking the top card flicks it to the bottom; the button fans the whole pile into an arc.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-polaroid-stack` - root with tokens
- `__title` - heading above the pile
- `__table` > `__pile` > `__card` - positioned prints
- `__btn` - the clickable print, holding `__pic` (SVG) and `__cap` (caption)
- `__bar` with `__fan` (spread toggle) and `__hint`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper` | print border colour |
| `--ik-ink` | caption colour |
| `--ik-shadow` | drop shadow |
| `--ik-card-w` | print width |
| `--ik-width` | maximum width |
| `--ik-flick-time` | speed of the tuck and fan |

Slots: the pictures (swap an SVG for an `<img>`), captions, title, button text. Add or remove `<li>` cards freely.

## Behaviour
The script keeps a list of cards, sets each card's stacking order, offset and tilt with custom properties and reorders the list when you tuck one. Fan mode lets any card be tucked. Nothing is stored. Reduced motion removes the flick and swing; the order still changes.

## Accessibility
Each print is a real button; in stack mode only the top one is in the tab order; in fan mode all are. The fan button reports `aria-pressed`. Pictures have text descriptions.

## Remix ideas
- A dark-wood desk with washi-tape corners holding each print.
- A kawaii sticker sheet with star-shaped frames and glitter captions.
- A police-evidence board with red string between prints and typed labels.
