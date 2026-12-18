# Tic-tac-toe
A chalkboard noughts-and-crosses board with a clever bot, a silly bot, or a friend, plus a running tally.

## What it is
A three-by-three board drawn in chalk strokes with hand-drawn X and O marks. Play the unbeatable minimax bot, a bot that picks at random, or share the screen with a friend. Wins and draws are tallied and kept.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tic-tac-toe` - root
- `__board-wrap` with `__title`, `__board` (nine `__cell` buttons, `data-mark` X or O, `is-win` on the winning line) and `__status`
- `__side` with `__modes` (`__mode`), `__tally` (`__x`, `__o`, `__d`), `__again`, `__wipe`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-board-bg` | slate colour |
| `--ik-frame`, `--ik-frame-dark` | wooden frame |
| `--ik-chalk` | text colour |
| `--ik-x`, `--ik-o` | mark colours |
| `--ik-win` | winning-line highlight |
| `--ik-line` | grid line colour |
| `--ik-draw` | mark draw-in time |

Slots: board title, mode names, status messages in `script.js`.

## Behaviour
The first player alternates each game. The clever bot searches the whole game tree so it never loses; the silly bot plays any free cell. Tally and chosen opponent are saved as `ik:tic-tac-toe`. Reduced motion shows marks instantly.

## Accessibility
Each cell is a button whose label gives its row, column and contents; filled cells are disabled; results are announced through a live region; mode buttons use `aria-pressed`.

## Remix ideas
- Pencil-on-graph-paper notebook with doodled X and O.
- Neon bar-sign noughts and crosses that buzz when you win.
- A 4x4 or 5x5 board where you need four in a row.
