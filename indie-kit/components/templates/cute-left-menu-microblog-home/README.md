# Cute left menu and microblog home
A pastel personal homepage with a left-hand menu, a microblog that has a mood line per post, and a few playful blocks.

## What it is
A starter template for a music-and-games hobbyist. A chunky left menu holds the links and a visitor counter with a little train; the right column stacks an update banner, a greeting, a dated microblog, a stats block, a click-the-square mini game and a box with copy-paste link-back code.

## Seen on
[lydels.neocities.org](https://lydels.neocities.org) - borrows its structure: a left-side menu with stacked blocks, a train counter, dated microblog entries with a status line, currently-playing and games-finished stats, a clickable grid of squares and a link-back box. This is an original rebuild; all names, text and art are invented.

## Anatomy
Sections in order, with the kit pattern each corresponds to:
- `__menu` and `__logo` - the left navigation
- `__counter` with `__led` - `hit-counter-led`
- `__banner` - `changelog-update-log`
- `__hello` - the greeting
- `__blog` (`__post`, `__status`) - `status-mood-widget`
- `__stats` - `currently-widget`
- `__grid` (`__squares`) - `click-the-square-grid`
- `__linkback` (`__btn88`, textarea) - `link-back-button-code`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page colour |
| `--ik-surface` | block colour |
| `--ik-text` | text |
| `--ik-accent` | pink headings and highlights |
| `--ik-mint` | hover and square colour |
| `--ik-lilac` | menu and tag background |
| `--ik-border` | outlines and shadows |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: menu links, microblog entries (symbol, date as DD-MM-YYYY, text, mood and activity), stats lines, the grid size (`SIZE`) and heart count (`HEARTS`) at the top of `script.js`, and the button code.

## Behaviour
The counter adds one per visit and keeps the total in `localStorage` under `ik:cute-left-menu-microblog-home` (a real site would ask a server). The grid hides five hearts at random among twenty-five squares; clicking reveals one, the status line keeps count, and the shuffle button starts again. The copy button copies the link-back code. The train gently rocks; reduced motion stops it.

## Accessibility
All controls are buttons or links; squares get a label that says what they held once opened; progress is announced through a status line; the current menu item is marked with `aria-current`.

## Remix ideas
- A night-sky version in navy and gold with moon phases as the grid squares.
- Swap the train for a tiny bus or boat and recolour for a travel diary.
- Make the microblog a plant-growth log with a leaf emoji for each mood.
