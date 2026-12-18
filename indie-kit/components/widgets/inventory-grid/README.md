# Inventory grid
A game-style satchel: a grid of item slots with rarity colours, hover and focus tooltips, a detail panel and sell, tidy and refill buttons.

## What it is
Twenty-four slots, twelve filled with invented junk and treasure. Peek at an item with the pointer or arrow keys, click to select it, sell it for scrap, or tidy the bag so the rarest items come first.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [altalenae.neocities.org](https://altalenae.neocities.org/inventory.html) - Inventory section with sub-pages for trinkets, dvds and bag, entered from a row of six inline links under a rule.

## Anatomy
- `.ik-inventory-grid` - root; `data-ik-cols` sets the columns (4 rows are always shown)
- `__head` - `__title`, `__coins`
- `__slots` (a listbox) of `__slot` buttons with `data-rarity`, `__qty`, and `--empty`
- `__detail` - `__glyph`, `__dname`, `__rarity`, `__desc`, `__actions` with `__btn`
- `__tip` - the floating tooltip

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | fonts |
| `--ik-bg`, `--ik-slot`, `--ik-edge` | panel, slot and border colours |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-accent` | selection, tooltip border, main button |
| `--ik-common`, `--ik-uncommon`, `--ik-rare`, `--ik-epic`, `--ik-legend` | rarity colours |

Slots: title, the `ITEMS`, `WORTH` and starting positions in script.js.

## Behaviour
Hover or keyboard focus shows a tooltip with name, rarity and worth, and fills the side panel. Click selects (click again to deselect). "Sell for scrap" removes the item and adds coins; "Tidy up" sorts by rarity then name; "Refill satchel" restores everything. State is saved under `ik:inventory-grid`. Reduced motion removes the tooltip fade and the selected lift.

## Accessibility
Slots are options in a listbox with spoken names, quantity and rarity; arrow keys move between slots (roving tabindex); tooltip text is duplicated in the live detail panel, so nothing depends on hover.

## Remix ideas
- A kawaii bento box with food items and pastel slots.
- A cassette-tape shelf where each slot is a mixtape.
- A tabletop-game component tray with wood and brass.
