# Random quote box
A library-card quote box: pull another card for a new quote, or pin one to see it next visit.

## What it is
A ruled catalogue card in a wooden drawer that shows one quote at a time from an invented list. A button slides in a different card, and "Pin it here" remembers your favourite.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-random-quote` - root, holds tokens and `data-ik-autoload`
- `__tab` - drawer label and the "card N of M" count
- `__card` - the ruled paper card with `__label`, `__quote`, `__author`, `__stamp`, `__hole`
- `__bar` - wooden strip with `__btn` buttons and the `__pinned` message

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typewriter font |
| `--ik-paper`, `--ik-ink` | card colour and text |
| `--ik-rule`, `--ik-margin` | ruled lines and the red margin |
| `--ik-wood`, `--ik-wood-dark` | drawer strip and borders |
| `--ik-button`, `--ik-button-text` | main button |
| `--ik-slide-time` | how long a new card takes to slide in |

Slots: the `QUOTES` array at the top of script.js (text and attribution), the label, the stamp text, and `data-ik-autoload="1"` to open on the pinned quote.

## Behaviour
On load it shows the pinned quote if there is one, otherwise a random one. "Pull another card" never repeats the card on screen. "Pin it here" stores the card number in `localStorage` under `ik:random-quote`. With reduced motion the card changes without sliding.

## Accessibility
The quote is in a polite live region so a change is announced once. Both controls are real buttons with visible focus. Text is dark ink on cream paper. Reduced motion removes the slide.

## Remix ideas
- A neon sign box on a brick wall that flickers once when the quote changes.
- A fortune-style paper strip pulled from a tin, in a cottagecore palette.
- A terminal "message of the day" that types the quote out.
