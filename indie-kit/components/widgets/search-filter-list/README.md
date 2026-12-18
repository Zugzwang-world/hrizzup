# Search and filter list
A card-catalogue style list you can search by typing and narrow with kind buttons, all in the browser.

## What it is
A personal-site collection page (here a drawer of photocopied zines) with a live search box, filter chips and a running count. Matching words are highlighted and an apology appears when nothing matches.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [keymapsgb.neocities.org](https://keymapsgb.neocities.org/) - Search pages for railways and airfields.

## Anatomy
- `.ik-search-filter-list` - root and token holder
- `__head`, `__title`, `__sub` - the drawer label
- `__controls` - the form holding search, chips and reset
- `__input` - the search field; `__chip` - one kind button (`data-ik-filter`)
- `__count` - polite status line ("Showing 3 of 8")
- `__list` and `__card` - the items; each card carries `data-ik-kind`
- `__empty` - the no-results message

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-paper-edge` | card-catalogue paper and its edge |
| `--ik-ink` | text and border colour |
| `--ik-accent` | active chip and default card stripe |
| `--ik-tab` | idle chip colour |
| `--ik-line` | ruled lines and focus ring |
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-radius` | corner rounding of fields |

Slots: the title and subtitle, the chips (add a chip with a new `data-ik-filter` and give cards the same `data-ik-kind`), and the list items.

## Behaviour
Typing filters the cards as you go (case-insensitive substring of any text on the card) and highlights matches. Chips filter by kind and combine with the search. "clear" resets both. The last search and chip are remembered in `localStorage` under `ik:search-filter-list`. The card pop-in is a small CSS animation, switched off for reduced motion.

## Accessibility
The search field has a visible label, chips are real buttons with `aria-pressed`, and the count is a polite live region so results are announced. Focus rings are thick and visible; hidden cards are removed from the tab order.

## Remix ideas
- A green-on-black terminal "file search" for a retro BBS vibe.
- Pastel sticker-sheet cards for a kawaii collection of stamps.
- A record-shop crate with sleeve covers instead of ruled cards.
