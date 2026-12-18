# Washi pocket collage
A scrapbook page of tape, stamps, stickers and a drawing.

## What it is
A "pockets" section like a paper journal spread: a teacup doodle taped on, a kraft pocket with stamps peeking out, three peel-off stickers and a lined note scrap. The tapes change pattern when pressed.

## Seen on
- [fairygore.neocities.org](https://fairygore.neocities.org/) - a pockets section collaging washi tape, a drawing, stamps and stickers. Ours is an original rebuild of the idea, with all art invented.

## Anatomy
- `.ik-washi-pocket-collage` - root page
- `__board` - the grid of items
- `__card` (`--drawing`, `--note`) - paper pieces
- `__tape` (`--top`, `--flap`, `--corner`) - buttons with `data-pattern` 0 to 4
- `__pocket`, `__stamps`, `__stamp`, `__flap` - the kraft pocket
- `__sticker`, `__reset` - peelable stickers and their reset

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-kraft`, `--ik-kraft-dark` | the pocket |
| `--ik-tape-1` to `--ik-tape-4` | tape colours |
| `--ik-hand` | font |
| `--ik-peel-time` | peel speed |

Slots: the SVG drawing, the caption, the pocket label, the note list.

## Behaviour
Pressing a tape cycles it through five patterns (striped, dotted, gingham, pinstripe, starry) and the choice is saved in `localStorage` under `ik:washi-pocket-collage`. Stickers toggle peeled; the reset button sticks them back. Reduced motion removes the transitions.

## Accessibility
All interactive pieces are buttons with labels; stickers expose `aria-pressed`. Text is dark ink on cream.

## Remix ideas
- A dark-academia version with wax-seal stickers and black masking tape.
- Y2K holographic tapes with a glitter overlay.
- Drag-to-place stickers anywhere on the page.
