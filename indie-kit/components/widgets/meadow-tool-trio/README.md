# Meadow tool trio
A fan-site tool hub for an invented creature game: move reminder, gift distribution station and egg previewer in one handheld shell.

## What it is
On many fan sites the useful tools are the whole point of the site. This widget gathers three of them behind tabs on a little green handheld: a **move reminder** (pick a buddy and level, build a four-move set and see the cost), a **gift station** (live, soon and gone gifts that hand out a ticket code) and an **egg peeker** (walk steps, watch the egg wobble, preview the odds and take a practice peek). The game and all names are invented.

## Seen on
Interactive game tools as a site's main pages, as seen on [bluemoonfalls.com](https://bluemoonfalls.com/). This is an original rebuild of the idea, with our own game, code and art.

## Anatomy
- `.ik-meadow-tool-trio` - root and tokens; `data-ik-today` fixes the demo's "today"
- `__head`, `__title`, `__note` - banner
- `__tabs`, `__tab` - the tablist
- `__screen`, `__panel` - the LCD and the three tool panels
- `__chip`, `__move`, `__slider` - controls in the move reminder
- `__slots`, `__slot`, `__slot-num`, `__slot-name`, `__slot-type` - the four numbered set slots (`__slot--empty` when unfilled)
- `__gifts`, `__gift`, `__tag`, `__claim` - the distribution list
- `__egg`, `__meter`, `__odds`, `__go` - the egg previewer

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-shell`, `--ik-shell-light`, `--ik-shell-dark` | plastic body and its bevel |
| `--ik-lcd`, `--ik-lcd-dark` | screen and button faces |
| `--ik-ink` | text and outlines |
| `--ik-accent`, `--ik-accent-text` | action buttons and picked moves |
| `--ik-gold` | "soon" tags |
| `--ik-step` | speed of the progress bar |

Slots: buddy and move lists, gift list and the egg odds are plain arrays at the top of `script.js`; swap them for your own game.

## Behaviour
Tabs switch panels (arrow keys, Home and End also work). Claiming a gift remembers it in `localStorage` under `ik:meadow-tool-trio` and tries to copy the ticket code. The egg peeker rolls a random practice result from the listed odds. With reduced motion the egg stops wobbling and the bar jumps.

## Accessibility
Proper tablist with roving focus, real buttons, results announced through live regions, visible focus outlines. Only the egg wobbles; it stops under reduced motion.

## Remix ideas
- A pastel pink "kawaii cartridge" skin with star-shaped chips.
- A night-mode lantern theme in navy and amber for a spooky game.
- Replace the tools with a fishing-log, a recipe scaler and a seed-planting timer for a farming game.
