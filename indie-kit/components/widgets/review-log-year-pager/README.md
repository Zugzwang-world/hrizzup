# Review log with year pager
Game review entries laid out as tables (cover, title and stars, developer/year/platform row, long review) with a year pager that star-brackets the current year.

## What it is
A personal game log in the old way: each review is a small HTML table with a cover on the left, a title bar with a star rating, a row of developer, year and platform, and a paragraph of review. A pager of years sits on top; the current year is wrapped in stars and brackets, and picking another year swaps the tables.

## Seen on
- [gamera.neocities.org](https://gamera.neocities.org/gamelog) - review tables with cover, title, developer/year/platform row, long review and a star-bracketed year pager. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-review-log-year-pager` - root, `data-ik-year`
- `__heading`, `__pager`, `__year` - title and year buttons
- `__entry` - one review `table` with `data-year`
- `__cover`, `__title`, `__stars`, `__facts`, `__review` - the table parts
- `__foot` - count line

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-ink` | page and text |
| `--ik-head`, `--ik-head-ink` | heading and title rows |
| `--ik-line`, `--ik-row` | borders and fact rows |
| `--ik-star` | stars and labels |
| `--ik-pager`, `--ik-pager-ink` | current year |
| `--ik-font` | font |

Slots: duplicate a `table`, set its `data-year`, add a year button. Covers are CSS gradients: swap in a real image in the cover cell.

## Behaviour
The script hides tables that do not match the chosen year, marks the button with `aria-current` (CSS adds the stars and brackets) and updates the count line. Arrow keys move along the pager. Nothing is stored or animated.

## Accessibility
Real tables with header cells, text labels for covers and star counts, visible focus, `aria-current` on the active year.

## Remix ideas
- Book log with spines instead of covers and a "re-read" tag.
- Film diary with a poster, runtime row and a "watched with" line.
- Add a filter by platform beside the year pager.
