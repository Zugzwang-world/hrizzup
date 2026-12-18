# Anniversary gif and hr home
A loud, loving 90s-style home page: gif header, eleven icon buttons, rainbow rules, a table welcome with a fireplace and a ten-year banner.

## What it is
A starter for a nostalgic gif-and-button homepage. A centred column on a starfield, divided by animated horizontal rules, built around a ten-year anniversary. Every animation is CSS; all names and text are invented.

## Seen on
[anlucas.neocities.org](https://anlucas.neocities.org) - its centred single column split by rules, with a gif header, eleven icon nav buttons, a one-cell table welcome, an anniversary banner and a badge footer.

## Anatomy
Root: `.ik-anniversary-gif-hr-home`. Sections in page order, with the kit pattern each one corresponds to:
- `__header` - five animated gifs flanking the welcome heading (fireworks, candle cake, neon, spinning star) (pattern: `sparkle-overlay`)
- `__rule` - animated rainbow horizontal rules between sections (pattern: `divider-animated`)
- `__nav` - eleven 88x31 icon buttons: home, about, art, gifs, games, links, html, guestbook, articles, buttons, downloads (pattern: `icon-button-nav`)
- `__welcome` - a single-cell table with the welcome text and a fireplace (pattern: `table-era-grid`)
- `__blinkies` - pink banner of twinkling stars around the anniversary caption (pattern: `blinkies-150x20-set`)
- `__badges` - lava lamps and made-with badges (pattern: `site-badges-made-with`)
- `__footbtns` - bookmark, host, link and e-mail buttons (pattern: `button-wall-88x31`)
- `__plaque` - copyright line and established date with a live age (pattern: `site-age-counter`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page column background (midnight purple) |
| `--ik-surface` | welcome table background |
| `--ik-text` | body text |
| `--ik-heading` | heading yellow |
| `--ik-accent` | pink accent and borders |
| `--ik-accent-2` | cyan links |
| `--ik-banner-bg` | anniversary banner pink |
| `--ik-banner-ink` | banner text |
| `--ik-border` | table border |
| `--ik-focus` | keyboard focus ring |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-btn-font` | font on small buttons |
| `--ik-btn-a` | button colour 1 (dark) |
| `--ik-btn-b` | button colour 2 (dark) |
| `--ik-btn-c` | button colour 3 (dark) |
| `--ik-btn-d` | button colour 4 (light) |
| `--ik-btn-e` | button colour 5 (light) |
| `--ik-btn-f` | button colour 6 (light) |
| `--ik-btn-fg-on-dark` | text on dark buttons |
| `--ik-btn-fg-on-light` | text on light buttons |
| `--ik-btn-edge` | button outline |

Slots: site name and tagline; five header gifs (CSS drawings); eleven nav buttons; welcome text; banner caption; made-with badges; footer buttons; established date (EST in script.js).

## Behaviour
The script works out how long the site has existed from the date in `EST` and prints it on the plaque; the bookmark button shows the keyboard shortcut for your system; demo links do not navigate. Nothing is stored. Reduced motion freezes every animation.

## Accessibility
Real links with focus rings; the decorative gifs, lamps and star rows are hidden from screen readers; the banner text is dark on pink; nothing blinks faster than about once a second.

## Remix ideas
- A 20-year anniversary in sepia with a cassette-tape nav.
- Swap the fireplace for a glowing CRT showing the latest update.
- Replace the eleven nav buttons with a vertical menu of tabs for a school project site.
