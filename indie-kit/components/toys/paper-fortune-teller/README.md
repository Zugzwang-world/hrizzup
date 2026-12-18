# Paper fortune teller
The folded-paper playground oracle, in SVG.

## What it is
Pick a colour and the paper spells it out, squeezing open and shut once per letter. Then pick a number and it opens and shuts that many times. Finally pick a secret word and your fortune is revealed on the note. Each new fold adds a random twist, so the same choices can give a different fortune next time.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-paper-fortune-teller` - root, tokens
- `__desk` with `__svg`: `__body` (the squeezed group), four `__flap` groups (`--0` to `--3`), `__crease`, `__pin`
- `__card`: `__title`, `__steps`, `__say` (spoken counting), `__fortune`, `__again`
- State classes: `--inner` (numbers and words), `--busy` (while counting), `is-wide` and `is-tall` on the body

## Customise
| Token | Controls |
|---|---|
| `--ik-c0` to `--ik-c3` | the four flap colours |
| `--ik-ink` | outlines and text |
| `--ik-note` | the sticky note |
| `--ik-squeeze` | depth of the squeeze (smaller is deeper) |
| `--ik-beat` | speed of each open or close |
| `--ik-font` | handwriting font |

Slots: `COLOURS`, `NUMBERS`, `WORDS` and `FORTUNES` arrays in `script.js`, the card title.

## Behaviour
Each stage locks the flaps, plays its counting beats, then unlocks the next stage. The fortune index is a small sum of your three picks plus a random offset chosen on every fold. Nothing is stored. With reduced motion there is no squeezing; counting is announced as text.

## Accessibility
Each flap is a focusable `role="button"` with a label and works with Enter or Space; a visible white outline marks focus; progress and counts are in a polite status line; steps are a numbered list.

## Remix ideas
- A midnight version with moon, star, sun and comet flaps and cosmic prophecies.
- A pastel kawaii sticker-sheet style with heart-shaped fortunes.
- A spooky seance board where the paper creaks and the fortunes are warnings.
