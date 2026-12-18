# Menu board
A chalkboard cafe menu laid out like a site map: filter sections, tap dishes onto a running order slip with a live total.

## What it is
A small cafe's menu board that doubles as a price list and a tiny site map: the left rail lists the sections like pages (`index`, `hot-things`, `cold-things`, `bakes`), the middle shows dishes with dotted price leaders, and a paper slip on the right keeps your order and total.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [nyaa.neocities.org](https://nyaa.neocities.org/cafe) - Cafe page of repeated entry blocks: icon header, bulleted item list with icon bullets, full-width illustration, small clover note.

## Anatomy
- `.ik-menu-board` - root, tokens and `data-ik-currency`
- `__head`, `__title`, `__tag` - cafe name and tagline
- `__map` with `__tab` buttons - the site-map style section filter (`data-ik-filter`)
- `__sections` holding `__section` blocks (`data-ik-section`), each with a `__h` heading and a `__list` of `__item` buttons (`__name`, `__dots`, `__price`) and a one-line description
- `__slip` - the order slip: `__slip-list`, `__empty`, `__total` with `__sum`, and `__clear`

## Customise
| Token | Controls |
|---|---|
| `--ik-board`, `--ik-board-edge` | board and frame colours |
| `--ik-chalk`, `--ik-chalk-dim` | main and faded chalk |
| `--ik-chalk-yellow`, `--ik-chalk-pink`, `--ik-chalk-blue` | title/price, headings, tagline/focus accents |
| `--ik-hand`, `--ik-plain` | lettering and label fonts |

Slots: name and tagline, section names, each item's `data-ik-name` and `data-ik-price` (and its visible name and price), the currency symbol.

## Behaviour
Choosing a tab shows only that section (`index` shows all). Clicking a dish adds one to the slip; the `-` button removes one; "tear up slip" empties it. The total is recalculated each time. The slip is stored in `localStorage` under `ik:menu-board`. Nothing animates.

## Accessibility
Tabs are buttons with `aria-pressed`. Dishes are real buttons, the slip list is `aria-live="polite"`, removal buttons name their dish. Chalk-on-board contrast is well above 4.5:1; focus rings are thick and visible.

## Remix ideas
- A neon-lit ramen bar: black board, pink and cyan glow, prices in yen.
- A retro diner placard with letter-board slots and a chrome frame.
- A bookshop "menu" where dishes are reading-list entries and the slip is a borrowing card.
