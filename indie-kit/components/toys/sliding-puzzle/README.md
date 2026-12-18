# Sliding puzzle
A fifteen-tile wooden sliding puzzle that can switch to painting a little landscape across the tiles.

## What it is
Slide numbered wooden tiles around a tray until they read 1 to 15, or flip on picture mode and rebuild a painted sunny scene. Shuffles are made by real legal moves, so every puzzle is solvable. A "hold to peek" button shows the solved layout while pressed.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sliding-puzzle` - root (`--picture` modifier when picture mode is on, `--peek` while peeking)
- `__tray` and `__board` - the frame; `__tile` buttons (`is-home` when in place) each with a `__face`
- `__card` with `__title`, `__blurb`, `__stats` (`__moves`, `__time`, `__best`), `__buttons`, `__msg`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-wood`, `--ik-wood-dark` | outer frame |
| `--ik-tray` | the tray |
| `--ik-tile`, `--ik-tile-edge` | tile wood and bevel |
| `--ik-ink` | text colour |
| `--ik-card` | info card |
| `--ik-accent` | title and buttons |
| `--ik-slide` | slide time |

Slots: title, blurb, the picture layers in `.ik-sliding-puzzle--picture .ik-sliding-puzzle__face` (swap any CSS scene).

## Behaviour
Clicking a tile next to the gap slides it; arrow keys slide the tile on the opposite side of the gap toward it. The timer starts on the first move and pauses when the tab is hidden. Your fewest moves is saved as `ik:sliding-puzzle`. Reduced motion makes tiles jump instead of glide.

## Accessibility
Tiles are real buttons labelled with their number and place; arrow keys work from anywhere in the widget; results and hints go to a live region; the peek button also works with Space or Enter.

## Remix ideas
- Pastel cat-photo puzzle drawn with CSS cats.
- A metallic sci-fi keypad with glowing numbers.
- A 3x3 kids' version with chunky fruit tiles.
