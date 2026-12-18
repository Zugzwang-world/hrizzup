# Interests table (two columns)
A two-column interests table with clickable favourites and a search box.

## What it is
The classic "about me" grid: category on the left, a pile of likes on the right. Ours runs on purple ridge borders and a loud wallpaper. Each like is a little pill you can star, and the search box lights up matches while dimming the rest.

## Seen on
- [combatbaby.neocities.org](https://combatbaby.neocities.org/): an interests table with General, Music, Movies, TV and Games rows.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-interests-two-column-table` - root panel, tokens
- `__title` - the title bar
- `__tools`, `__find`, `__hits` - search label, field and match count
- `__table`, `__caption` - the table; rows are `th` (category) plus `td` (items)
- `__item` - one interest button (`--hit`, `--dim` during search)
- `__foot`, `__reset` - footer and the forget-favourites button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | body and label fonts |
| `--ik-page`, `--ik-ink` | panel and text |
| `--ik-head-bg`, `--ik-head-ink`, `--ik-border` | title bar, row labels, borders |
| `--ik-row-a`, `--ik-row-b` | zebra rows |
| `--ik-fave`, `--ik-hit` | favourite colour, search highlight |

Slots: title, row names, the item buttons. Add a row by copying a `tr`.

## Behaviour
Clicking an item toggles a star and saves your favourites in `localStorage` under `ik:interests-two-column-table`. Typing in the search box highlights matching items and dims the others; the count is announced politely. No animation.

## Accessibility
Real `table` with `th scope="row"`; toggles use `aria-pressed`; text contrast is above 4.5:1.

## Remix ideas
- A Windows-style properties dialog with grey bevels and tabs for each category.
- A recipe-card "likes and dislikes" version with two-colour hearts.
- A terminal `cat interests.txt` skin with green text and `grep` as the search.
