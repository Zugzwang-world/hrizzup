# Media log table
A sortable log of films and games with rating bars, a type filter and a running average, in amber-on-black terminal style.

## What it is
A personal "what I watched and played" table on a glowing amber monitor. Click any column name to sort (again to reverse), filter to films or games, and watch the average rating update.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [gamera.neocities.org](https://gamera.neocities.org/gamelog) - Review entries in tables: cover, title row, developer/year/platform row, long review; year pager with star-bracketed current year.
- [caehdus.neocities.org](https://caehdus.neocities.org/) - Link to a media-logs, layouts and inventory section.
- [miela583.neocities.org](https://miela583.neocities.org/) - Game Index page implied as the log of every game.

## Anatomy
- `.ik-media-log-table` - root and token holder
- `__head`, `__title`, `__sub` - heading
- `__bar`, `__types` with `__type` buttons, `__avg` - filter bar and average
- `__wrap` - scrollable region; `__table` - the table; `__sort` - header sort button
- `__pips` - the rating bar; `__foot`, `__cursor` - blinking prompt

Each row has `data-ik-type`; the year and rating cells carry `data-ik-v` with the number used for sorting.

## Customise
| Token | Controls |
|---|---|
| `--ik-screen` | screen background |
| `--ik-glow` | main phosphor colour |
| `--ik-dim` | secondary text |
| `--ik-line` | table rules |
| `--ik-hi` | highlighted text and sort arrows |
| `--ik-case` | monitor casing |
| `--ik-font` | font |

Slots: rows (add rows, keep the same cell order), column titles, heading.

## Behaviour
Sorting is done in the browser on the existing rows (numbers numerically, text alphabetically, ties by title). `aria-sort` marks the active column. The sort, direction and type filter are saved in `localStorage` under `ik:media-log-table`. The only animation is the blinking prompt cursor, switched off for reduced motion.

## Accessibility
Real table with a caption, column and row headers, and sort buttons inside the headers; `aria-sort` reports state; the average is a polite status. The rating shows its number as text next to the bar. The table region scrolls sideways and is keyboard focusable on narrow screens.

## Remix ideas
- A pastel diary-style table with sticker stars for a kawaii watchlist.
- A green phosphor version with a typing-in animation for new rows.
- A poster-wall grid view alongside the table.
