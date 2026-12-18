# Now playing, two shelves
A now-page of games split into "with friends" and "on my own" shelves, as tappable cartridges.

## What it is
Instead of a bare list, each game is a little cartridge standing on a wooden shelf. Tapping one logs an hour; the weekly total updates and is remembered.

## Seen on
- [unexplainedsightingsofcowboys.neocities.org](https://unexplainedsightingsofcowboys.neocities.org/): a now section with the games being played, split under multiplayer and singleplayer. Ours is an original rebuild of the idea with invented games.

## Anatomy
- `.ik-now-playing-two-shelves` - root
- `__title`, `__lead`, `__reset` - heading, intro, clear button
- `__shelf` - a heading and a `__row` of cartridges
- `__cart` (plus `--red`, `--blue`, ...) - one game; `__label`, `__note`, `__hours` inside
- `__total` - weekly total

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-wood`, `--ik-wood-dark` | shelf and frame |
| `--ik-wall`, `--ik-ink` | wall and text |
| `--ik-accent` | title |
| `--ik-cart-text`, `--ik-cart-w` | cartridge text and width |

Slots: copy a `li` to add a game; pick a colour modifier or set `--ik-c`.

## Behaviour
Each tap adds one hour to that game and to the total. "clear week" sets all to zero. Values are kept in `localStorage` under `ik:now-playing-two-shelves`. Hover lifts a cartridge; reduced motion turns that off.

## Accessibility
Real buttons with visible focus. The hours are text, not colour alone.

## Remix ideas
- Vinyl records on a crate shelf for a "now listening" page.
- Paperback spines for "now reading".
- Seed packets for a "now planting" page.
