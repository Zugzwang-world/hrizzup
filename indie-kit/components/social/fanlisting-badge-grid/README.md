# Fanlisting badge grid
Forty small linked fan badges you can filter by theme and click for a member number, followed by two collapsible clique lists.

## What it is
The fanlisting and clique section of a personal site: a dense grid of little fan badges (each one a subject you are officially a fan of), then lists of the cliques you belong to and run. Badges are drawn by the script from a glyph and a colour pair; clicking one tells you your made-up member number.

## Seen on
- [vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/): a grid of about forty small linked fan badges for fanlistings, followed by clique lists. Ours is an original rebuild of the idea, with invented subjects.

## Anatomy
- `.ik-fanlisting-badge-grid` - root; `__head`, `__title`, `__sub`
- `__filters` / `__chip` - category toggles
- `__grid` / `__cell` / `__badge` with `__glyph`, `__text`, `__name`, `__kind`
- `__detail` - the status line
- `__cliques` and `__list` - native `details` lists of cliques

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-page`, `--ik-ink` | card and text |
| `--ik-edge` | borders and accents |
| `--ik-chip`, `--ik-panel` | chip, detail line and list backgrounds |
| `--ik-tile-w` | minimum badge width |

Slots: the `LISTINGS` array (name, glyph, category) and `PAL` colours in script.js; the clique lists are plain HTML.

## Behaviour
Chips hide badges outside a category and report how many remain. Clicking a badge marks it current and writes a made-up member number and join date. Links are `#`. Nothing is stored.

## Accessibility
Toggle chips use `aria-pressed`; each badge link has a "... fanlisting" name; glyphs are hidden from screen readers; the detail line is polite. The clique lists need no script.

## Remix ideas
- A pixel-art look with 1px hard borders and a tiny heart per member count.
- A wooden card-catalogue drawer for the clique lists.
- Sort badges by join date with a little timeline slider.
