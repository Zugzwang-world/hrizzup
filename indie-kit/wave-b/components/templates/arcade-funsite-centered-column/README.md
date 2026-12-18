# Arcade funsite home page (centred column)
A cluttered retro-gaming funsite home page in one centred column: logo, badges, blinkies, updates, currently, to-do, gallery and button walls.

## What it is
A complete starter home page for a gaming and cartoon fan site, the kind that grows for years: a skewed arcade logo, rows of 88x31 badges and blinkies, a visits milestone, grouped text links (including the "dusty old funpages" nobody deletes), a big WELCOME, a dated update log, a CURRENTLY area with a status line and what's being played, a housekeeping to-do list, a screenshot shelf, a neighbour button wall and copyable link-to-me codes. Everything is drawn in CSS on a checkered dark backdrop; the sample owner "Bolt" and their Sprocket Attic are invented.

## Seen on
- [wackyworkbench.neocities.org](https://wackyworkbench.neocities.org): borrowed the structure and mood of a long single-column gaming funsite (badge rows, blinkies, updates, currently, chores, screenshots, button walls, link-to-me codes). Ours is an original rebuild: all names, text and art are our own.

## Anatomy
Sections in order, each a BEM part of `.ik-arcade-funsite-centered-column` that can be swapped or removed:

| Section | Class | Kit pattern |
|---|---|---|
| Header logo | `__header`, `__logo`, `__logo-top`, `__logo-main`, `__logo-sub` | wordart-styles |
| Badge row | `__badges`, `__btn` (+ `--teal`, `--pink`, `--ink`, `--paper`, `--stripe`, `--self`) | buttons-88x31-set |
| Blinkies | `__blinkies`, `__blinkie` (+ `--teal`, `--ink`) | blinkies-150x20-set |
| Visits milestone | `__milestone`, `__milestone-burst` | views-milestone-badge |
| Navigation | `__nav`, `__nav-label`, `__nav-old` | navbar-button-row |
| Welcome | `__welcome`, `__pixel-heading`, `__intro` | pixel-bitmap-heading, about-me-card |
| Updates log | `__updates`, `__updates-list` | changelog-update-log |
| Currently | `__currently`, `__status-grid`, `__status`, `__playing`, `__cart` | status-mood-widget, currently-widget |
| Housekeeping | `__todo`, `__todo-list`, `__todo-check` | todo-list |
| Snapshot shelf | `__gallery`, `__viewer`, `__viewer-shot`, `__shots`, `__thumb`, `__shot--*` | screenshot-gallery-retro |
| Neighbours | `__neighbours`, `__wall` | button-wall-88x31 |
| Elsewhere | `__elsewhere`, `__wall`, `__banners`, `__banner` | button-wall-88x31 |
| Link to me | `__linkme`, `__linkme-item`, `__code`, `__copy` | link-back-button-code |
| Footer | `__footer` | footer-link-bar |

Shared parts: `__box-title` (small section labels), `__kicker`, `__meta`, `__sr` (screen-reader-only text).

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page base colour under the checker |
| `--ik-tile` | checker tile colour |
| `--ik-panel` | dark boxes, and text on bright buttons |
| `--ik-ink` | main text colour |
| `--ik-muted` | small print and old links |
| `--ik-accent` | yellow accent: logo, links, buttons |
| `--ik-accent-2` | teal accent: headings, dates, focus ring |
| `--ik-accent-3` | pink accent: hard shadows and blink colour |
| `--ik-border` | box borders and dividers |
| `--ik-font` | body font |
| `--ik-font-head` | logo and big heading font |
| `--ik-font-mono` | labels, dates and code font |
| `--ik-width` | widest the column gets |
| `--ik-blink-speed` | length of one blinkie cycle |

Slots: site name and tagline, the eight badges, ten blinkies, the milestone number and caption, the three link groups, the welcome paragraph, update entries, status line, playing-now entry, chores, five screenshots (scene class plus `data-ik-caption`), neighbour and elsewhere buttons, banners, your link-to-me codes, footer lines. `data-ik-store` on the root names the saved chore list.

## Behaviour
- Ticking a chore saves it in `localStorage` under `ik:arcade-funsite-centered-column:<store>:todo:<key>` and strikes it through.
- Screenshot thumbnails are buttons: clicking one shows it in the big viewer, updates the caption and marks it pressed.
- Code boxes select all their text on click or focus; the copy button copies it, or says "press ctrl+c" if the clipboard is not allowed.
- Blinkies swap colours on a slow stepped cycle (well under three changes a second); the milestone burst wobbles gently. With reduced motion both stop and the gallery swap does not fade.

## Accessibility
All controls are real links, buttons, checkboxes and read-only text boxes with a visible teal focus ring. Gallery buttons carry `aria-pressed` and hidden names, the caption is a polite live region, decorative art is hidden from screen readers, and text keeps at least 4.5:1 contrast on its box.

## Remix ideas
- "Make it a spooky funsite: purple-black checker, green slime accents, blinkies that flicker like candles."
- "Turn it into a pastel cartoon fan page with a cream background, soft pink buttons and a rounded bubbly logo."
- "Make it look like a 90s handheld screen: four shades of olive green, pixel borders on every box, and a monospace logo."
