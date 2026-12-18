# Index card grid
A whole page of library-style index cards in a drawer, filterable by collection tabs.

## What it is
A directory-or-collection layout: a wooden drawer header, tab dividers and a responsive grid of ruled catalogue cards, each with a call number, a title link, a note and a "lent out" stamp.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-index-card-grid` - root and page shell, holds the tokens
- `__head` with `__drawer`, `__title`, `__lede` - the drawer front
- `__tabs`, `__tab`, `__count` - filter buttons and the live card count
- `__grid` - responsive list of cards
- `__card` with `__call`, `__name`, `__text`, `__stamp` (`--out` variant) - one index card
- `__foot` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-wood` | drawer header colour |
| `--ik-card`, `--ik-card-edge` | card paper and edge |
| `--ik-rule-red`, `--ik-rule-blue` | the header rule and the faint lines |
| `--ik-ink` | text colour |
| `--ik-stamp`, `--ik-stamp-out` | stamp colours |
| `--ik-gap` | space between cards |

Slots: drawer label, title, lede, each card (`data-ik-kind` names its collection; tab `data-ik-filter` must match), footer. `data-ik-active` sets the starting tab.

## Behaviour
The script hides cards that do not match the pressed tab and updates the count. Nothing is stored. Hover lifts a card; reduced motion removes the lift.

## Accessibility
Tabs are real buttons with `aria-pressed`; the count is a polite live region; links have visible focus. Text contrast is high on cream paper.

## Remix ideas
- Pastel cards with washi-tape corners for a stationery-blog look.
- A dark "terminal drawer" where cards are green phosphor slips.
- Swap the cards for record sleeves to make a music collection index.
