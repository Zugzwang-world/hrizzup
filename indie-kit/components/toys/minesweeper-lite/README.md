# Mine Patrol lite
A small grey-bevel desktop mine-clearing puzzle: 9 by 9 cells, 10 mines, a red LCD counter, a timer and a face button. The demo page sets it on a teal desktop with a taskbar strip and two drawn icons (demo backdrop only, outside the copy-paste markers).

## What it is
Dig squares to reveal how many mines touch them, flag the ones you suspect and clear the board. The first click is always safe, empty areas open up on their own, and clicking a satisfied number opens its neighbours. A flag-mode button makes it playable on touch screens.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [howsoonisnow.org](https://howsoonisnow.org/) - Playable Minesweeper.

## Anatomy
- `.ik-minesweeper-lite` - root; `data-ik-cols`, `data-ik-rows`, `data-ik-mines`
- `__titlebar`, `__menu` - the window dressing
- `__panel` with `__bar` (`__lcd` for `__mines` and `__time`, `__face`) and `__grid` of `__cell` buttons (`is-open`, `is-flag`, `is-mine`, `is-boom`, `is-wrong`, `data-n`)
- `__foot` with `__flagmode` and `__msg`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | window font |
| `--ik-face`, `--ik-light`, `--ik-shadow`, `--ik-darkest` | the bevels |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-lcd-bg`, `--ik-lcd-on` | counter display |
| `--ik-cell` | cell size |

Slots: window title, board size and mine count attributes.

## Behaviour
Mines are placed on the first dig, away from it. The timer counts seconds and pauses while the tab is hidden. Your fastest win is saved as `ik:minesweeper-lite`. Right-click, a 450 ms press on touch, or F flags a cell. Nothing animates.

## Accessibility
Every cell is a button with a row, column and state label; arrow keys move between cells (roving focus), Enter or Space digs, F flags. Results are announced via a live region.

## Remix ideas
- A garden version: hidden gophers, carrot flags and soil-brown tiles.
- A beveled space-station panel with green phosphor numbers.
- A larger 16 by 16 expert board with a hex-grid look.
