# Map sticker collecting book
Tap map pins to collect stickers into a book in three finishes.

## What it is
A tiny travel game: a hand-drawn map with six towns and a sticker book beside it. Visit a town to stick its sticker in, in glossy, clear or hologram finish.

## Seen on
[devhank.neocities.org](https://devhank.neocities.org/): map-based collecting games with how-to-play notes and sticker book finishes. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-map-sticker-collecting-book` - root (`data-ik-finish` sets the starting finish)
- `__how` - how-to-play note
- `__map`, `__pin` - map and town pins
- `__finishes` - finish radio buttons
- `__slots` - the book's slots; `__count`, `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ink` | type |
| `--ik-sea`, `--ik-land` | map colours |
| `--ik-pin` | pin colour |
| `--ik-page`, `--ik-edge` | book colours |

Slots: title, note, pin names and `data-x`/`data-y`, icons in `script.js`.

## Behaviour
A click on a pin sticks that town's sticker in the chosen finish. The book is remembered in `localStorage` (`ik:map-sticker-collecting-book`); Empty the book resets. Reduced motion removes the stick animation.

## Accessibility
All controls are buttons; the finish group uses radio roles; progress is announced politely.

## Remix ideas
- A space map collecting planet patches.
- A train-route map collecting ticket stamps.
- A dark treasure map with coins instead of stickers.
