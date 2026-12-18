# Scratch card reveal
A fairground instant-win ticket with three silver foil panels you scratch away with the pointer.

## What it is
Canvas foil sits over hidden symbols. Rub it away with a mouse, finger or pen; once about half a panel is clear it drops the rest of the foil. Match three symbols to win. The demo is rigged to win roughly a third of the time.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scratch-card-reveal` - root, tokens and `data-ik-win-odds`
- `__ticket` - the gold card; `__brand`, `__title`, `__rule` are its copy
- `__row` > `__panel` - three focusable panels
- `__symbol` - the hidden symbol; `__foil` - the canvas covering it
- `__result` - live-region message; `__buttons` > `__btn` - "Scratch it for me" and "New card"

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | headline and body fonts |
| `--ik-ticket`, `--ik-ticket-dark` | ticket colours |
| `--ik-ink` | text and outline colour |
| `--ik-panel` | colour under the foil |
| `--ik-win` | winner message colour |
| `--ik-symbol-size` | size of the hidden symbols |

Slots: brand, title, rule and small-print text; the `SYMBOLS` list at the top of `script.js` (character and colour); the win and lose messages; `data-ik-win-odds` (0 to 1). The foil colours are painted in `paintFoil`.

## Behaviour
Each panel has its own canvas, repainted with silver foil, speckles and a "SCRATCH HERE" stamp. Dragging erases with `destination-out`; coverage is sampled on a coarse grid. The result is decided when a card is dealt, not by luck of scratching. Nothing is stored. With reduced motion the foil is removed at once instead of being swept away and fading.

## Accessibility
Each panel is a keyboard button: Enter or Space scratches it for you. The symbols are hidden from screen readers until revealed, and the result is announced through a polite live region. Panels and buttons show a visible focus ring.

## Remix ideas
- A birthday-card version where the foil is gold glitter and the prize is a message.
- A gothic "reveal your fortune" card with black foil and a candle-lit panel.
- Advent calendar: 24 small foils, one per day.
