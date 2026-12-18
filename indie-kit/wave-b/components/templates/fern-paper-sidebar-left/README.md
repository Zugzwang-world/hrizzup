# Fern-paper sidebar home page
A plant-keeper's notebook home page: striped fern banner, left nav and status box, welcome with teapot, update log, now cards, badges, guestbook.

## What it is
A complete starter home page for a cosy, hobby-centred personal site. A moss-green banner with a
hand-drawn fern sprig sits over a classic two-column layout: a left column of navigation buttons and
a little status box, and a main column with a welcome note, a taped-on update log, "on the bench right
now" cards, a wall of 88x31-style badges and a guestbook invitation. A dark footer carries a webring
and a visitor count. Everything is invented: Odile, her ferns and her sourdough starter, Gus.

## Seen on
- [maplepond.neocities.org](https://maplepond.neocities.org): the assigned site. Its home page could
  not be fetched (the request failed), so nothing was borrowed from it; the layout is the common
  sidebar-left home page and the theme is our own.

## Anatomy
Root: `.ik-fern-paper-sidebar-left` (CSS grid: banner, side, main, foot). Sections in order:

| Section | Class | Kit pattern |
|---|---|---|
| Banner with fern sprig and title | `__banner`, `__sprig`, `__title`, `__kicker`, `__tagline` | `sidebar-left-classic` (its header banner) |
| Left navigation buttons | `__nav`, `__nav-list`, `__nav-link` | `sidebar-link-boxes` |
| Status box (mood, watering, kettle) | `__status`, `__status-list` | `status-mood-widget` |
| Welcome with drawn portrait | `__welcome`, `__portrait`, `__heading` | `about-me-card` |
| Update log with older notes toggle | `__updates`, `__log`, `__older`, `__older-toggle` | `changelog-update-log` |
| Now cards | `__now`, `__now-list`, `__card`, `__card-tag` | `currently-widget` |
| Badge wall | `__buttons`, `__badges`, `__badge`, `__badge--clay`, `__badge--gold`, `__badge--paper` | `button-wall-88x31` |
| Guestbook call to action | `__guestbook`, `__cta` | `guestbook-classic` (its entry link) |
| Footer with webring and counter | `__footer`, `__ring`, `__count` | `webring-nav-bar`, `hit-counter-odometer` |

Each section is self-contained markup, so a tool can delete or reorder one without touching the rest.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | page and card paper colour |
| `--ik-panel` | pale sage panel background |
| `--ik-ink` | outlines, shadows, footer and body text |
| `--ik-moss` | banner, nav buttons and badges |
| `--ik-clay` | headings, dates, tags and current page |
| `--ik-gold` | tape, portrait ground and footer links |
| `--ik-sage` | fern sprig, leaf bullets and soft shadows |
| `--ik-font-head` | serif for titles and headings |
| `--ik-font-body` | body text font |
| `--ik-font-mono` | typewriter font for dates, labels and badges |
| `--ik-line` | border and outline width |
| `--ik-radius` | box corner rounding |
| `--ik-speed` | hover transition speed |

Content slots: banner kicker, site name and tagline; nav links; status rows; welcome heading and
intro; update entries (newest first, older ones inside the details toggle); three now cards; badges;
guestbook note and link; webring names and visitor count.

## Behaviour
No script. The older update notes sit in a native `<details>` toggle. Nav buttons, badges and the
guestbook button lift slightly on hover. Nothing is stored. The layout drops to one main column
under about 830px and to a single stacked column under 640px. Reduced motion removes the hover
lifts and transitions.

## Accessibility
All controls are real links or a native disclosure, with a dashed focus ring. The home link has
`aria-current="page"`, every section is labelled by its heading, the teapot drawing has a text label
and the fern sprig is hidden from screen readers. Text colours pass 4.5:1 on their backgrounds.

## Remix ideas
- "Make it a rainy-night version: ink-blue paper, moss turned to slate, gold tape turned to silver."
- "Turn it into a tea blog: swap the now cards for 'brewing', 'steeping', 'spilled', and the sprig for a tea leaf."
- "Give it a pressed-flower scrapbook feel: cream panels with torn edges and a lavender palette."
