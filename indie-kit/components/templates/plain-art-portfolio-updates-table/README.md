# Plain art portfolio with updates table
Classic hand-coded artist home page: banner, intro, work categories, a dated updates table with NEW badges, 88x31 buttons and a footer nav.

## What it is
A starter home page for someone who wants to show artwork on a plain, honest page. Fill in your own banner, text, categories and update rows.

## Seen on
[camo93.neocities.org](https://camo93.neocities.org): borrows the plain stacked structure and the dated updates table. Everything here is an original rebuild with invented content.

## Anatomy
1. `__banner` - header image and tagline (banner / hero)
2. `__intro` - welcome text (about-me box)
3. `__categories` - work categories list (`link-directory-categorized`)
4. `__weather` - decorative sky-report chart (`space-weather-widget`)
5. `__updates` - dated table with `__new` badges (`changelog-update-log`, `new-updated-badge-inline`)
6. `__buttons` - four 88x31 buttons (`buttons-88x31-set`)
7. `__nav` - navigation block (`footer-link-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page paper |
| `--ik-surface` | table and widget background |
| `--ik-text` | text and borders |
| `--ik-accent` | current page, focus |
| `--ik-link` | links |
| `--ik-new` | NEW badge |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: banner drawing, intro text, categories, update rows (MM.DD.YY), button labels, nav links.

## Behaviour
The sky report redraws invented numbers on a timer (`data-ik-refresh`, milliseconds) and on the refresh button; it stops when the tab is hidden and does not tick under reduced motion. Nothing is stored.

## Accessibility
Landmarks use real headings, a table with header cells and links; focus rings are visible; badges stop blinking under reduced motion.

## Remix ideas
- Swap the palette to dark blue with cream text for a night studio.
- Turn the categories into thumbnail cards.
- Replace the sky report with a moon-phase or tide widget.
