# Flip-square mosaic
A quilted grid of ninety-six squares with a click-a-square prompt; each click flips a square and its neighbours to reveal a hidden pixel picture.

## What it is
A page that just says "Click a square!" over a grid of patchwork tiles. Every click turns the square and the four around it face up with a little 3D flip, and underneath a pixel picture (a sailboat at sunset) slowly appears. The prompt changes as you go, and finishing it gives a small reward line.

## Seen on
[lydels.neocities.org](https://lydels.neocities.org/) shows a clickable grid of squares with a click-on-a-square prompt. Ours is an original rebuild of the idea, with our own quilt look and hidden picture.

## Anatomy
- `.ik-flip-square-mosaic` - root; `--done` when every square is up
- `__head`, `__prompt`, `__count` - the heading, the changing prompt and the live count
- `__board` - the grid, filled by the script
- `__tile` (`--up` when turned; `data-q` picks its quilt colour) with `__card`, `__face--front` and `__face--back`
- `__foot`, `__note`, `__reset` - the footer and the "turn them all back" button

## Customise
| Token | Controls |
|---|---|
| `--ik-q0` to `--ik-q4` | the five quilt colours on the fronts |
| `--ik-stitch` | dashed stitching and border |
| `--ik-ink`, `--ik-paper`, `--ik-accent` | text, card and prompt colours |
| `--ik-flip` | how long a flip takes |
| `--ik-font`, `--ik-display` | fonts |

Slots: the `ART` rows (one letter per square) and the `COLORS` table at the top of `script.js` define the picture; change them for any image up to the grid size you like (set `data-ik-cols` to match). Prompts live in the `PROMPTS` list.

## Behaviour
A click flips the square at once and its four neighbours a moment later, never flipping any back. The turned squares are saved in `localStorage` under `ik:flip-square-mosaic`. Reset turns everything over again with a short wave. With reduced motion flips are instant.

## Accessibility
Each square is a real button; the board is one tab stop and arrow keys, Home and End move around it. Labels give the position and, once turned, what the square shows. The count is announced politely. Flips are slow and do not flash.

## Remix ideas
- A scratch-and-sniff garden where each square reveals a flower.
- Hide a link to a secret page behind the last square.
- Bigger squares with emoji on the back instead of a pixel picture.
