# Lavender webmistress stacked home
A long, layered, nostalgic home page for a personal site with a profile, a status box, a calendar, rings and a chatbox.

## What it is
One centred column of boxed sections, the way hand-kept personal sites were stacked in the early 2000s. It includes a working "At the Moment" clock, a real month calendar with one crossed-out day, and a past-layouts shelf whose buttons really re-skin the page by swapping tokens.

## Seen on
[avenue.neocities.org](https://avenue.neocities.org): borrows the stacked order of banner, intro, profile, nav, status, calendar, rings, cliques, link-to-me and chatbox, and the archive of earlier layouts. All names, text and art here are invented.

## Anatomy
- `__banner`, `__title`, `__subtitle`: header art and name
- `__intro`: welcome text
- `__profile` (profile-card-oldsocial)
- `__nav` (navbar-button-row)
- `__sites`: other sites
- `__moment` (currently-widget)
- `__calendar` (calendar-month)
- `__rings` (webring-nav-bar)
- `__cliques` (cliques-fanlistings)
- `__archive` (new:past-layouts-archive)
- `__linkme` (link-back-button-code)
- `__chat` (chatbox-shoutbox)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | main panel |
| `--ik-text` | text |
| `--ik-accent` | frames, headings, nav bar |
| `--ik-border` | dotted borders |
| `--ik-hi` | current-item highlight |
| `--ik-link` | links |
| `--ik-font-head`, `--ik-font-body` | fonts |

The past layouts are token sets keyed by `data-ik-layout` on the root (v1 to v4); add one by adding a new selector with different token values. Slots: every section's text.

## Behaviour
The clock and date update every 30 seconds. The calendar is built for the current month and the 13th is crossed out. Layout buttons set `data-ik-layout`. The chatbox keeps up to 30 messages in `localStorage` under `ik:lavender-webmistress-stacked-home`; swap for a server when real.

## Accessibility
Controls are buttons, links and labelled inputs with visible focus. Layout buttons use `aria-pressed`. The message list is a polite live region. No animation.

## Remix ideas
- A dark midnight version with star-sticker bullets.
- A school-notebook skin with graph-paper background and washi-tape headings.
- A fanlisting-first version where the cliques box fills the top.
