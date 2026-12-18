# Bingo card
A bingo hall card with a number caller: draw balls, dab squares, shout BINGO.

## What it is
A 5 by 5 card laid out the traditional way (B 1-15, I 16-30, and so on, free space in the middle) and a little caller panel. Squares you tap get an ink dab; a finished line lights up.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bingo-card` - root; two columns (card, caller)
- `__card` - `__hall` line, `__letters` header, `__grid` of `__cell` buttons (`--free`, `--win`, `--called`), `__banner`
- `__caller` - `__calllabel`, `__ball`, `__recent`, `__btn` buttons (`--alt`), `__tip`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and headline fonts |
| `--ik-card`, `--ik-ink` | card paper and text |
| `--ik-head`, `--ik-head-text` | letter header colours |
| `--ik-line` | cell borders |
| `--ik-dab` | dauber ink colour |
| `--ik-ball` | caller ball |
| `--ik-panel`, `--ik-panel-text` | caller panel |

Slots: hall name line, tip text.

## Behaviour
"Call a number" draws an unused ball from 1-75; cells matching called numbers get a teal inset hint but still need a tap to dab. Any five in a row, column or diagonal shows the BINGO banner and highlights the line. "New card" reshuffles. The card, dabs and calls are stored under `ik:bingo-card`. Reduced motion removes the ball bounce, dab pop and banner slam.

## Accessibility
Each cell is a toggle button labelled like "B7, dabbed". The called number is a polite live region; the banner is assertive. Focus rings are thick. Contrast is dark ink on cream.

## Remix ideas
- A "Friend bingo" card with phrases from your guestbook instead of numbers.
- A neon arcade version with glowing balls.
- A seasonal card with leaf stamps as the dabs.
