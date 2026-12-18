# Retro stats table
A glowing arcade high-score table with sortable columns, dashed cell borders and a neon double frame.

## What it is
A scoreboard-style data table for league standings, game stats or collection counts. Click a column heading to sort it.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [aacil.neocities.org](https://aacil.neocities.org/) - Counts: symbols, pageviews, disabled artists.
- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Two-column interests table with General, Music, Movies, TV, Games rows.
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/) - Pipe-delimited tables listing titles with published and updated dates, grouped by topic headings.

## Anatomy
- `.ik-stats-table-retro` - root and tokens
- `__title`, `__hint` - heading and tip
- `__scroll` - wrapper that scrolls sideways inside itself on tiny screens
- `__table`, `__caption` - the table
- `__sort` - the button inside each column heading (`data-ik-type="num"` or `"text"`)
- `__foot`, `__status` - footer line and the live sort note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | table typeface and size |
| `--ik-bg`, `--ik-text` | background and text |
| `--ik-head`, `--ik-head-bg` | heading text and row |
| `--ik-row-alt` | zebra stripe |
| `--ik-border`, `--ik-hot` | frame, grid and highlight |

Slots: all text and rows. Put the raw number in `data-ik-value` when the cell shows commas or units.

## Behaviour
Starts sorted by best score. Clicking a heading sorts rows by that column; clicking again reverses. Nothing is stored.

## Accessibility
Native table semantics, `aria-sort` on the active heading, a polite live note of the sort. Hover and focus states are visible.

## Remix ideas
- A green-and-white spreadsheet-grid look with row numbers.
- A baseball trading-card stat table in cream and navy.
- A hacker "top downloads" table with bar-graphs in the cells.
