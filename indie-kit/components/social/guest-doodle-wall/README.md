# Guest doodle wall
A chalkboard wall where visitors draw with crayons on a small pad and pin their doodle up next to everyone else's.

## What it is
A visual guestbook. Visitors scribble on a canvas pad, choose a crayon and thickness, sign with a name, and pin the picture to a wall of taped-up doodles.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [howsoonisnow.org](https://howsoonisnow.org/) - Doodlez gallery of visitor drawings.
- [sabrin.party](https://sabrin.party/) - Prompt to click and leave a doodle under a fanclubs heading.

## Anatomy
- `.ik-guest-doodle-wall` - root and tokens
- `__easel`: `__canvas`, `__tools` (`__swatch`, `__size`), `__sign` (`__name`, `__btn`), `__status`
- `__wall` list of `__card` items, each an image or SVG plus a signature

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-board`, `--ik-chalk` | board and chalk |
| `--ik-paper` | drawing paper colour |
| `--ik-frame` | wooden frame |
| `--ik-tape` | tape colour |
| `--ik-button-bg`, `--ik-button-text` | buttons |
| `--ik-ring` | focus and selected ring |

Slots: crayon colours (`data-ik-colour` on swatches), seed doodles, and the title.

## Behaviour
Pointer drawing is captured on the canvas. "Pin it up" turns the drawing into a PNG data URL, adds a card to the wall and keeps the latest three in `localStorage` under `ik:guest-doodle-wall` (skipped quietly if storage is full). A real site would upload the image to a server. Reduced motion removes the pin-in animation.

## Accessibility
Focus the pad and use arrow keys to move the pen; Space lifts or lowers it; Shift makes steps bigger. Colour and size buttons use `aria-pressed`, and a status line reports pinning. Every doodle has alt text.

## Remix ideas
- A whiteboard with dry-erase marker colours and a smudge eraser.
- A pixel-art pad with a 32x32 grid and a limited palette.
- A tiny postcard back where doodles sit beside a stamp.
