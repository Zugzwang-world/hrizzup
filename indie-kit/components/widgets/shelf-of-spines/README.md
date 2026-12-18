# Shelf of spines reading list
A drawn wooden bookshelf of clickable book spines, with a notes card and a site nav that has the bookshelf as the current page.

## What it is
A reading-list page set in a corner room. Twelve spines of different heights, widths and colours stand on two shelves. Pick one and it tilts out of the row while a lined notes card shows the title, author, status and a one-line verdict. A little red tab marks the book being read right now.

## Seen on
- [daliwali.neocities.org](https://daliwali.neocities.org/) - a bookshelf page linked from the intro navigation next to inventory and links. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-shelf-of-spines` - root and tokens
- `__top`, `__site`, `__nav` - header with the four page links (`aria-current` on bookshelf)
- `__case`, `__shelf` - the bookcase and its shelves
- `__book` plus `--c1..c8` (colour), `--hs/hm/hl` (height), `--wn/wm/ww` (width) - one spine; `__spine` is its title
- `__card` with `__hint`, `__title`, `__author`, `__status`, `__note` - the notes card
- `__tally` - the finished count

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | serif and spine fonts |
| `--ik-wood`, `--ik-wood-dark`, `--ik-back` | the bookcase |
| `--ik-paper`, `--ik-ink` | notes card and text |
| `--ik-accent` | reading tab, "reading now" label, focus ring |
| `--ik-pull` | lift of the chosen book |

Slots: each book's `data-title`, `data-author`, `data-status` (`finished`, `reading`, `abandoned`, `want`) and `data-note`.

## Behaviour
Clicking a spine selects it and fills the card; clicking it again puts it back. The finished count is worked out from the data attributes. Nothing is stored. Reduced motion removes the lift transition.

## Accessibility
Spines are buttons named by title and author with `aria-pressed`. The card is a polite live region. On narrow screens the shelves scroll sideways inside their own box rather than the page.

## Remix ideas
- A library-cart look with index cards instead of a wooden shelf.
- A neon "record store crate" version where spines are sleeves.
- Sort buttons that regroup books by status or colour.
