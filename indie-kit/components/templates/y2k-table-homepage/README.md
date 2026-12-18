# Y2K table-era homepage
A tribute to table-built Y2K homepages: seasonal banner, stacked image buttons, LED hit counter, tool badges, guestbook and old-host gallery.

## What it is
A home page laid out the way personal pages were in the hand-coded table era: one centred table, a banner across the top, a column of chunky bevelled buttons down the left and boxes in the middle, with badges and a guestbook at the bottom. The demo is the invented Gus's Gadget Garage.

## Seen on
- [bmh.neocities.org](https://bmh.neocities.org): borrows the structure of a deliberately Y2K table homepage: seasonal banner, image-button column, hit counter and badges for the tools and hosts used. This is an original rebuild; the text, art and names are new.

## Anatomy
Sections in page order, with the kit pattern each corresponds to:
- `.ik-y2k-table-homepage__table` - the whole centred layout (`table-era-grid`), made of `__row` and `__cell` parts
- `.ik-y2k-table-homepage__banner` - seasonal header that links home (`table-era-grid`), with `__season` to change it
- `.ik-y2k-table-homepage__menu` - stacked image buttons (`navbar-button-row`)
- `.ik-y2k-table-homepage__counter` - LED digits with a since-date (`hit-counter-led`)
- `.ik-y2k-table-homepage__welcome`, `.ik-y2k-table-homepage__about`, `.ik-y2k-table-homepage__links` - text boxes
- `.ik-y2k-table-homepage__marquee` - scrolling decorative strip
- `.ik-y2k-table-homepage__guest` - recent entries and a sign link (`guestbook-classic`)
- `.ik-y2k-table-homepage__tools` - 88x31 badges for the tools used (`badge-best-viewed`)
- `.ik-y2k-table-homepage__history` - old hosting homes gallery (`web-history-badges`)
- `.ik-y2k-table-homepage__statusbar` - browser-style status line

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-panel` | chrome grey and panel colours |
| `--ik-title` | headings and icon tiles |
| `--ik-ink`, `--ik-link` | text and link colours |
| `--ik-led`, `--ik-led-bg` | LED digits and their background |
| `--ik-light`, `--ik-dark` | bevel edges |
| `--ik-sky`, `--ik-ground` | banner scene (also set per season) |
| `--ik-font` | body font stack |
| `--ik-speed` | marquee time (10s to 40s) |

Slots: `data-ik-hits` (starting count) and `data-ik-season` (winter, spring, summer, autumn) on the root; button labels in `data-ik-page`; old-home notes in `data-ik-home`.

## Behaviour
The script adds your own visit to the LED counter (saved under `ik:y2k-table-homepage:visits`), cycles the season and remembers it, marks the current image button and echoes "Opening ..." in the status bar, and opens an old home's note when its button is pressed. Snow, marquee and the construction sign are CSS; reduced motion stops them all.

## Accessibility
The layout table has `role="presentation"` and turns into stacked blocks under 680px. Everything is a link or button with a visible focus box; the counter has a screen-reader number; the status bar is a polite live region.

## Remix ideas
- A mint-and-peach version with pastel bevels and a bunny banner.
- A dark "hacker garage" version with green LED counter and circuit-trace borders.
- A band fan page using the same grid: tour dates in the middle, merch buttons on the left.
