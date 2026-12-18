# Old forum board
A bulletin-board-style homepage: forum categories in tables, last-post columns and a pinned thread with a poster profile.

## What it is
The index of a message board used as a homepage: a gradient header with menu, breadcrumb line, collapsible category tables of forums with topic, post and last-post columns, a pinned thread showing a poster profile beside a message, and a footer line of who is online.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-old-forum-board` - shell
- `__top`, `__logo`, `__menu` - header and menu
- `__crumb` - breadcrumb line
- `__cat`, `__cathead`, `__fold`, `__table` - a collapsible category
- `__thread`, `__post`, `__poster`, `__msg` - the pinned thread
- `__foot` - who is online

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | page background |
| `--ik-cell` | table cell background |
| `--ik-cell-alt` | alternate row background |
| `--ik-line` | borders and rules |
| `--ik-head` | category header colour |
| `--ik-head-text` | category header text |
| `--ik-link` | link colour |
| `--ik-text` | body text colour |
| `--ik-font` | main font stack |

Slots: board name and tagline; category names and forum rows; pinned thread text; user names.

## Behaviour
Each fold button toggles its category table and updates aria-expanded. Nothing is stored. On narrow screens the count columns hide.

## Accessibility
Real table markup with column headers; category fold buttons expose aria-expanded and are keyboard operable; no animation.

## Remix ideas
- Dark purple board with neon links and avatar frames.
- Pastel girls-club message board with heart-shaped rank icons.
- Green-and-amber BBS terminal look with monospace everywhere.
