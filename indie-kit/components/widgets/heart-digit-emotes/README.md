# Heart-digit emote counter
A shop-counter showing how many emotes an artist has made, one candy-coloured heart per digit.

## What it is
Instead of a plain number, each digit sits inside its own little SVG heart, each place a different colour. A shelf of tiny drawn faces shows the newest emotes, and buttons add or retire emotes so the demo can be played with. The hearts pop when a digit changes.

## Seen on
Current number of emotes shown as four heart-number digits, as seen on [nukochannel.neocities.org](https://nukochannel.neocities.org/). This is an original rebuild of the idea: our hearts are inline SVG, not image files.

## Anatomy
- `.ik-heart-digit-emotes` - root; `data-ik-count` start number, `data-ik-digits` heart count
- `__ribbon`, `__title` - the shop banner and heading
- `__number` with `__sr` (spoken number) and `__hearts` holding one `__heart` SVG per digit
- `__shelf` and `__emote` - mini faces, built by the script
- `__controls` and `__btn` - count buttons
- `__foot` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-ink` | text and outlines |
| `--ik-panel`, `--ik-border` | card face and frame |
| `--ik-heart-1` to `--ik-heart-4` | heart colour for each place (repeats after four) |
| `--ik-heart-text` | digit colour |
| `--ik-heart-size` | width of each heart |
| `--ik-pop-time` | length of the pop |

Slots: banner text, title, footer text, `data-ik-count`, `data-ik-digits`.

## Behaviour
The script draws one heart per digit, writes the zero-padded number into them and pops any heart whose digit changed. The count is remembered in `localStorage` under `ik:heart-digit-emotes`. On a real site, drop the buttons and set `data-ik-count` yourself, or read the number from a data file. With reduced motion the hearts change without popping.

## Accessibility
The number is spoken once through a visually hidden element; hearts are `aria-hidden`. Buttons are real buttons with focus rings. Digits have a dark outline for contrast over any heart colour.

## Remix ideas
- Black-and-gold spade digits for a gothic tarot reader's "readings given" counter.
- Star-shaped digits in one rainbow gradient for a stream's "follower" count.
- Tiny pixel hearts in a 2x size for a sidebar widget.
