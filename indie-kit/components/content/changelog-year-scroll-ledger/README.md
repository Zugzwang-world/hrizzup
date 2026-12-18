# Changelog year-scroll ledger
Hand-inked paper ledger of dated site updates with year tabs, rubber-stamp kinds and a jester-cap doodle.
## What it is
A changelog for a personal site that has been growing for years. Entries sit on ruled paper, each with a date and a rubber stamp (new, fix, silly); a row of year tabs shows one year at a time, or all of them, and a line at the bottom counts what is shown.
## Seen on
- [foolsparadise.neocities.org](https://foolsparadise.neocities.org/): a dated update list spanning several years. Ours is an original rebuild of the idea, with our own art and invented entries.
## Anatomy
- `.ik-changelog-year-scroll-ledger`: the paper sheet (root)
- `__head`, `__cap` (inline SVG doodle), `__title`, `__sub`
- `__years` with `__year` buttons (`data-ik-year`, `aria-pressed`)
- `__list` of `__entry` items: `time`, `__stamp` (`--fix`, `--silly`), `p`
- `__count` with `__num`
## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | ledger paper colour |
| `--ik-paper-edge` | inner paper edge |
| `--ik-ink` | text, border and shadow ink |
| `--ik-muted` | subtitle and count text |
| `--ik-accent` | 'new' stamp and focus colour |
| `--ik-accent-2` | 'fix' stamp colour |
| `--ik-accent-3` | 'silly' stamp colour |
| `--ik-rule` | ruled lines |
| `--ik-head-font` | title, dates and tabs font |
| `--ik-body-font` | entry text font |
| `--ik-speed` | tab and entry animation speed |

Slots: title, subtitle, year tabs, entries (each with `data-ik-year`), the starting year (`data-ik-year` on the root, or `all`), the count line.
## Behaviour
Clicking a year tab hides entries from other years and updates the count; `all` shows everything and adds the year to each date so entries from different years stay distinguishable. Left and right arrows move between tabs. Nothing is stored. Under reduced motion the entries appear without the ink-in slide and tabs do not wiggle.
## Accessibility
Tabs are real buttons with `aria-pressed`; the list is `aria-live="polite"` so screen readers hear the change; focus shows a dashed outline; dates use `<time datetime>`.
## Remix ideas
- A green-on-black terminal log where year tabs are `cd 2024` commands.
- A pastel sticker diary with washi-tape tabs and heart stamps.
- A ship's logbook in sepia with compass-rose doodle and "storm" / "calm" stamps.
