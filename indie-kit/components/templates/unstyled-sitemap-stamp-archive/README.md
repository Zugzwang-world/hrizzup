# Unstyled sitemap and stamp archive
A deliberately plain archive home page: a long list of pages and a wall of tiny graphics sorted by kind.

## What it is
White page, blue links, Times, bullets, no grid. The charm is the density: a sitemap with blinking new! tags, a sister site list, seven groups of tiny CSS-drawn graphics, stacked badges, a cursor link and a hazard-tape construction strip. The wall can be filtered and pictures can be "taken".

## Seen on
[liedown1.neocities.org](https://liedown1.neocities.org): borrows the single centred column of plain headings and lists, the sitemap with new tags, the sorted collection of tiny graphics, the stacked badges and the desktop and mobile split. All art and text here are invented.

## Anatomy
- `__cursor` (cursor-custom-set): toggles a pencil cursor, shown top and bottom
- `__nav` (navigation-desktop-mobile-split)
- `__header`
- `__sitemap` (sitemap-page) with `__new` tags
- `__wall` (stamp-collection-wall): `__filters`, `__run` groups, `__img` kinds
- `__badges` (badge-best-viewed)
- `__contact` (contact-links-card): `__mail`
- `__construction` (under-construction-banner)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and panel colour |
| `--ik-text` | text |
| `--ik-accent`, `--ik-visited` | link colours |
| `--ik-border` | heading rules |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: sitemap entries, graphic labels and counts (the wall markup), badge texts.

## Behaviour
The cursor link switches a data-URI pencil cursor and remembers it in `localStorage` under `ik:unstyled-sitemap-stamp-archive`. Filter buttons hide groups. Clicking or pressing Enter on a picture marks it taken. Reduced motion stops the blink and the hammer.

## Accessibility
Real links and buttons. Each picture is labelled by its words ("stamp: moon", "blinkie: snack time"); the script turns it into a focusable toggle button with `aria-pressed`, so Enter or Space takes it. Picture text carries a full black outline so it stays readable on every stripe and dot pattern. Stamps are cut with a CSS mask (perforated paper edge, glyph from `data-ik-glyph`, value from `data-ik-value`), and their focus ring is drawn inside the paper so the mask cannot hide it.

## Remix ideas
- A paper-ledger skin with ruled lines and rubber-stamp sizes.
- A dark terminal archive with green stamps.
- A pastel scrapbook with taped corners on every picture.
