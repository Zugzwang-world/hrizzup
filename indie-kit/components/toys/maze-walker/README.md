# Maze walker
A freshly generated hedge maze to walk through.

## What it is
Every game builds a brand new perfect maze (one route between any two cells) with a depth-first generator. Guide Sheila the snail from the top-left corner to the lettuce at the bottom-right. Your trail is marked, steps and time are counted, and the best time for each size is remembered.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-maze-walker` - root, tokens, `data-ik-size`
- `__top`: `__title`, `__hud` (`__steps`, `__time`, `__best`)
- `__board` with `__canvas` and the `__win` message
- `__controls`: `__sizes` (`__chip`), the `__pad` of four `__dir` buttons, `__actions` (`__new`, `__again`)

## Customise
| Token | Controls |
|---|---|
| `--ik-hedge`, `--ik-hedge-light` | the walls |
| `--ik-path`, `--ik-trail` | floor and the trail |
| `--ik-lawn` | the grass border |
| `--ik-snail` | the shell colour |
| `--ik-ink`, `--ik-card`, `--ik-accent` | text, card and buttons |
| `--ik-font` | font |

Slots: title, `SIZES` (columns and rows per size) in `script.js`, `data-ik-size` for the starting size.

## Behaviour
Arrow keys or W A S D (while the page or the maze has focus), the on-screen arrows, or a swipe on the maze move one cell if there is no wall. The clock starts on the first step and stops at the lettuce. Best times are kept per size in `localStorage` as `ik:maze-walker`. "Restart this one" keeps the maze and clears your run. There is no animation beyond a small pop of the win panel, which reduced motion removes.

## Accessibility
Keyboard, button and swipe control; focus ring on the canvas; win message in a polite status region; the on-screen arrows are labelled buttons. The page only intercepts arrow keys when focus is on the page itself or inside the toy.

## Remix ideas
- A dungeon version with torch-lit stone walls and a key to find.
- A snowy night maze with glowing lantern trail dots.
- A paper-and-pencil puzzle book look on graph paper.
