# Pixel sprite-header review stack
A Spanish-language pixel hub: stacked sections with sprite headers over a looping backdrop.

## What it is
A starter home page for a media fan: news, socials, filterable reviews, status rows, counters, a clap button, guestbook links and a pausable looping backdrop (CSS, standing in for a video).

## Seen on
[herotrap.neocities.org](https://herotrap.neocities.org): borrows the single stacked column of sprite-headed sections, the review filter and the looping backdrop. All text and art are our own.

## Anatomy
- `__backdrop` - looping background (`video-background-loop`)
- `__masthead` - title and pause switch
- `__news` - dated entries DD.MM.YYYY (`changelog-update-log`)
- `__social` - links and RSS (`follow-feed-buttons`)
- `__reviews` - filter bar and list (`review-type-filter-bar`)
- `__status` - mood, activity, song, playing, watching (`status-mood-widget`)
- `__about`, `__gallery`
- `__stats` - total and current counters (`hit-counter-led`) and clap button (`clap-highfive-counter`)
- `__guestbook` - sign and read links (`guestbook-classic`)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and section colours |
| `--ik-text`, `--ik-accent`, `--ik-accent2`, `--ik-border` | text, accents, borders |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-loop-time` | backdrop speed |

Slots: every section's text. Swap the backdrop for a real `<video muted loop>` if you wish.

## Behaviour
Filter buttons hide reviews by medium. Visits and claps persist in `localStorage` (`ik:pixel-sprite-header-review-filter-stack`). Reduced motion starts the backdrop paused.

## Accessibility
Real buttons and links, pressed states, live count, visible focus, one column at 320px.

## Remix ideas
- A green phosphor terminal version.
- A pastel handheld-console palette.
- English copy with music-only reviews.
