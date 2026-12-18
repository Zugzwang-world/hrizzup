# Bookshelf reading list
A wooden bookcase of drawn book spines; choose one to read the owner's rating and note, and filter by read, reading or want-to-read.

## What it is
Two shelves of CSS-drawn spines in different heights, widths and colours. A gold ribbon marks "reading now", dashed tops and a faded look mark "want to read". Clicking a spine lifts it off the shelf and fills a note card below.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [daliwali.neocities.org](https://daliwali.neocities.org/) - Bookshelf page linked from the intro nav, next to inventory and links.

## Anatomy
- `.ik-bookshelf-reading-list` - root and token holder
- `__head`, `__title`, `__sub` and `__legend` with `__filter` buttons
- `__case` - the wooden frame; `__shelf` - one shelf (a list); `__book` - one spine button
- `__card`, `__ctitle`, `__cby`, `__cstat`, `__cnote` - the detail card

Each book carries `data-ik-title`, `data-ik-author`, `data-ik-rating` (0 to 5), `data-ik-status` (`read`, `reading` or `want`), `data-ik-note`, plus `data-ik-h` and `data-ik-w` (1 to 4) for its size.

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | the case and shelf boards |
| `--ik-back` | inside of the case |
| `--ik-card` | detail card colour |
| `--ik-ink` | text |
| `--ik-accent` | status text colour |
| `--ik-ribbon` | the "reading now" ribbon and focus ring |
| `--ik-font`, `--ik-hand` | print and handwriting fonts |
| `--ik-pull-time` | how fast a spine lifts |

Spine colours cycle through five values in the stylesheet (`--ik-spine`); edit those or set `--ik-spine` per book.

## Behaviour
Clicking or pressing Enter on a spine selects it (`aria-pressed`), fills the card and remembers the last pick in `localStorage` (`ik:bookshelf-reading-list:last`). The filter buttons hide shelves' books that do not match. Reduced motion shrinks the lift and removes the transition.

## Accessibility
Each spine is a real button with an `aria-label` combining title and status; the vertical title text is visual only. The card is a polite live region. Status is also shown with a word and shape, never colour alone. Shelves scroll sideways inside themselves on tiny screens.

## Remix ideas
- A pastel kawaii shelf with sticker spines and a washi-tape card.
- Library-due-date stamps instead of star ratings.
- A single dark-wood shelf of vinyl records laid out the same way.
