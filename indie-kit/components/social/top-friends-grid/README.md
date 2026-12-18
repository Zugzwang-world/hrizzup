# Top friends grid
A ranked grid of eight best friends with avatars, where you can pick one and move them up or down.

## What it is
The agonising "Top 8" of a 2000s profile page: a bright panel, a grid of avatar tiles and a rank under each name. Visitors can pick a friend and move them up or down the ranking, which is remembered.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Friend space grid of avatars with a view-all link.

## Anatomy
- `.ik-top-friends-grid` - root with tokens
- `__title`, `__sub` - heading bar and blurb
- `__grid` - ordered list; each `__cell` has a `data-id`
- `__pick` - the button inside a cell, holding `__pic` (CSS avatar `--1` to `--8`), `__name`, `__rank`
- `__tools`, `__btn`, `__msg` - move up, move down, reset, and a status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-panel`, `--ik-ink` | panel and text colours |
| `--ik-head-bg`, `--ik-head-ink` | title bar |
| `--ik-cell-bg`, `--ik-cell-border` | tile colours |
| `--ik-pick` | selected highlight |
| `--ik-link` | name colour |
| `--ik-btn-bg`, `--ik-btn-ink` | button colours |
| `--ik-move-time` | hop animation length |

Slots: title, blurb, each friend's name and avatar glyph. More than eight works; the grid wraps.

## Behaviour
Click a tile to select it (click again to deselect), then use Move up or Move down; the rank labels renumber and the order is stored in `localStorage` as `ik:top-friends-grid`. Reset restores the written order. The moved tile does a small hop, removed with reduced motion.

## Accessibility
Tiles are real buttons with `aria-pressed`; the status line is a `role="status"` region announcing each move; focus returns to the moved friend.

## Remix ideas
- Photo-booth strips instead of squares, in sepia.
- A pixel-art "party" of eight characters with health bars as friendship level.
- A pastel Top 5 for a kawaii diary, with heart-shaped frames.
