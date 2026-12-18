# Neighbour activity feed
A friendly feed of what your site neighbours updated, filterable by street, with waves and a button to peek for new news.

## What it is
A small "what are the neighbours up to" feed for a personal-site community. Each update has a little house, who did what, when and where, and a wave button. Yellow rows are unseen.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-neighbour-activity-feed` - root and tokens
- `__head`, `__title`, `__sub` - the street-sign header
- `__filters` with `__chip` buttons (one per street, `data-ik-street`)
- `__list` of `__item` rows: `__house`, `__text` (with `__when`), `__wave`
- `__foot` with `__btn` buttons and `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-paper`, `--ik-text` | card and text |
| `--ik-accent` | main button |
| `--ik-border` | outlines and hard shadow |
| `--ik-chip-on`, `--ik-chip-on-text` | selected filter |
| `--ik-unseen` | unseen row highlight |
| `--ik-sign` | header colour |

Slots: street names (the `data-ik-street` values), the update rows, and the `POOL` of simulated new updates in `script.js`.

## Behaviour
Filter chips hide rows from other streets. A wave button toggles and counts. "Look out of the window" adds a simulated update from a small list (replace it with a real feed fetch), and "Mark all as seen" clears the yellow. Nothing is stored. Reduced motion removes the drop-in animation.

## Accessibility
All controls are buttons with `aria-pressed` where they toggle. Each wave button has a label saying how many waves there are. A polite status line announces filter and refresh results.

## Remix ideas
- A subway-map version where streets are coloured lines.
- A cosy village noticeboard with paper scraps instead of rows.
- A terminal-style `tail -f` feed with timestamps.
