# Currently playing and games finished
An arcade-screen stats block: now playing, last beaten, and a cartridge tally of games finished this year.

## What it is
Three bordered cells on a dark screen. NOW PLAYING has a stepped progress bar, LAST BEATEN gives the previous game, and FINISHED IN 2026 shows a big count with one little cartridge per game. The demo button moves the bar up; when it reaches 100% the credits roll, the game moves to "last beaten", the tally goes up and the next game from the queue starts.

## Seen on
- [lydels.neocities.org](https://lydels.neocities.org/): a stats block with the game being played, the last game beaten and a games-finished count for the year. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-currently-games-finished-tally` - root, `data-ik-year`, `data-ik-finished`
- `__title`, `__grid`, three `__cell` blocks (`--now`, `--last`, `--count`)
- `__label`, `__game`, `__meta` - the text in each cell
- `__bar` and `__fill` - the progress bar
- `__count` and `__carts` - big number and one cartridge per finished game
- `__actions` with `__advance`, `__reset` and `__queue`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and base size |
| `--ik-screen` | screen background |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-now`, `--ik-last`, `--ik-count` | the three cell accents |
| `--ik-frame` | cabinet frame |
| `--ik-cart` | cartridge body |

Slots: the game names, the year, the starting count, and the `QUEUE` array at the top of `script.js`. On a real site, delete the buttons and type your own values.

## Behaviour
The state (progress, count, names, queue position) is stored in `localStorage` under `ik:currently-games-finished-tally`. Reset restores the markup's starting values. Reduced motion removes the cartridge drop and makes the bar jump.

## Accessibility
The bar is a `progressbar` with a label and value; the count is announced politely. Colours always sit with text labels. All controls are native buttons.

## Remix ideas
- A cosy notebook version: handwritten list, ink stamps instead of cartridges.
- Handheld-console look in four shades of green with a pixel font.
- Add a "hours played" row and a shelf of cover art drawn in CSS.
