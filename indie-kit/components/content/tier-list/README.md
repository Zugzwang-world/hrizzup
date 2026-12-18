# Tier list
Rank-your-favourites board with coloured S to D rows and a tray of tiles you pick up, drag or arrow-key into place.

## What it is
The internet's favourite way to be wrong about snacks, games or soups. Ten tiles start mostly ranked with a few left in the unranked tray; the visitor re-sorts them across five coloured tiers and the placement is remembered.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tier-list` - root, holds tokens
- `__head`, `__title`, `__sub` - heading block
- `__row` - one tier (`data-tier`), with `__label--s` to `--d` and a `__place` button
- `__zone` - the list of tiles in a tier; `__zone--pool` is the tray
- `__item` - a tile button (`data-id`, emoji span, name in `<b>`)
- `__status`, `__reset` - live message and reset button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | text fonts |
| `--ik-bg`, `--ik-panel` | board and row backgrounds |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-accent` | title, selected tile, reset button |
| `--ik-tier-s` ... `--ik-tier-d` | tier label colours |
| `--ik-tile`, `--ik-speed` | tile colour, hover speed |

Slots: title, byline, tier letters (keep `data-tier` and the matching script order `s a b c d`), and the tiles. The `data-tier` on each tile is its starting tier (`pool` for the tray).

## Behaviour
Click a tile to pick it up, then click a tier label or row to drop it; or drag with a mouse. Saved in `localStorage` under `ik:tier-list`. Reset returns everything to the starting ranking. Reduced motion removes the tile lift.

## Accessibility
Every tile and tier label is a real button. Arrow Up/Down moves a focused tile between tiers, Left/Right reorders it, and a polite live region says what happened.

## Remix ideas
- A pastel kawaii version ranking plushies, with heart-shaped tier labels.
- A terminal look with green monospace letters ranking command-line tools.
- A spooky version ranking haunted houses, tiers named Dread to Delight.
