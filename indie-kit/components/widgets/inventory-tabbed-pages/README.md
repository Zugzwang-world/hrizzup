# Inventory with sub-pages
A hand-written inventory page with six inline links under a rule, each opening a shelf of items you can inspect and stash in a bag.

## What it is
A personal "what I own" section turned into a tiny game. The links under the double rule switch between shelves (trinkets, dvds, the bag and more). Click an item to read its note, then stash it in the bag or put it back where it came from.

## Seen on
[altalenae.neocities.org](https://altalenae.neocities.org/inventory.html): an inventory section with sub-pages for trinkets, dvds and a bag, entered from a row of inline links. This is an original rebuild of the idea, with our own code, items and art.

## Anatomy
- `.ik-inventory-tabbed-pages` - root, tokens and `data-ik-capacity`
- `__head`, `__title`, `__sub` - heading block
- `__rule` and `__nav` - the double rule and the six inline links
- `__grid` - item slots; `__item` buttons with `__glyph` and `__label`; `__empty` slots
- `__note` - detail card with `__count`, `__name`, `__text`, `__action`, `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line` | page and notebook lines |
| `--ik-ink`, `--ik-rule` | text, outlines, shadows |
| `--ik-accent` | highlight and action button |
| `--ik-slot` | tile and empty slot colour |
| `--ik-tape` | tape strip |
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-pop-time` | hover time |

Slots: the heading text, the link labels (`data-page` must match a key in `PAGES` in script.js), the items (glyph, name, note, tile colour) and `data-ik-capacity`.

## Behaviour
Links switch pages without leaving the document. Items can be moved to the bag until it is full and returned to their home shelf. "Tidy everything away" restores the start state. Nothing is stored. Under reduced motion the hover nudge is removed.

## Accessibility
Links use `aria-current="page"`; items are buttons with `aria-pressed`; the grid is a polite live region. Focus rings are thick and visible.

## Remix ideas
- A pixel-art RPG satchel with item sprites and a coin counter.
- A museum catalogue look with accession numbers and glass-case shadows.
- A shoebox of mix tapes where each shelf is a different year.
