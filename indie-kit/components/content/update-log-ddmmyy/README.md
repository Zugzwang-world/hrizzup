# Update log, DD.MM.YY archive
A long scrolling reverse-chronological update list with DD.MM.YY dates, inline subpage links and year filter chips.

## What it is
The honest long-haul changelog: every small change since the site began, newest first, with the date in the day-month-year order and links straight to the page that changed. Year chips cut the archive down to one year.

## Seen on
[sakuradreams.neocities.org](https://sakuradreams.neocities.org/): A long reverse-chronological list of updates dated DD.MM.YY going back to 2023, with inline links to subpages. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-update-log-ddmmyy` - root
- `__bar`, `__dots`, `__title` - window title bar
- `__tools`, `__chip`, `__count` - year filter and live count
- `__list`, `__entry`, `__date`, `__text` - the scrolling log
- `__foot` - closing note

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | window background |
| `--ik-ink` | text |
| `--ik-bar` | title bar and dashes |
| `--ik-bar-ink` | title bar dots and chip text |
| `--ik-date` | date colour |
| `--ik-link` | link and focus colour |
| `--ik-row-alt` | alternate row tint |
| `--ik-edge` | outline and shadow |
| `--ik-chip-on` | selected chip |
| `--ik-font` | font |
| `--ik-list-height` | scroll area height |

Slots: title, list entries (time + text with links), year chips, footer joke.

## Behaviour
The chips hide entries whose `data-ik-year` does not match and update the count; the list scrolls back to the top. Nothing is stored and nothing animates.

## Accessibility
The log is an ordered list in a focusable scroll region with a name; chips are toggle buttons with `aria-pressed`; the count is a polite live region.

## Remix ideas
- A terminal `git log` look, with hashes in place of dates.
- A paper desk calendar where each entry is a torn page.
- A guestbook-style version with tiny doodles beside each entry.
