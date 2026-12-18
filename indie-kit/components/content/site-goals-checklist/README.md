# Site goals chalkboard
A chalkboard list headed "my goals for this site are" with tickable goals, a chalk progress bar and a wipe button.

## What it is
A public to-do list for your website. Visitors can see what you plan; you tick things as they happen.

## Seen on
[blackmagegaming.com](https://blackmagegaming.com/): a "my goals for this site are" list. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-site-goals-checklist` - root
- `__title` - heading
- `__list`, `__item`, `__box`, `__text` - goals
- `__foot`, `__meter`, `__fill`, `__score`, `__reset` - progress and reset

## Customise
| Token | Controls |
|---|---|
| `--ik-board`, `--ik-frame` | board and frame |
| `--ik-chalk`, `--ik-chalk-dim` | text and finished text |
| `--ik-tick` | ticks, bar, underline |
| `--ik-font` | font |
| `--ik-draw` | animation speed |

Slots: add or edit `li` items and use `checked` for goals already done.

## Behaviour
Ticking updates the bar and count and saves all boxes in `localStorage` under `ik:site-goals-checklist`. Wipe unticks everything. Reduced motion removes the transitions.

## Accessibility
Native checkboxes inside labels; the count is plain text.

## Remix ideas
- A sticky-note stack where finished goals are peeled away.
- A terminal TODO file with `[x]` markers.
- A quest log with star rewards at each tick.
