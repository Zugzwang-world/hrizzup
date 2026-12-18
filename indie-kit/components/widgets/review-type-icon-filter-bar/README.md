# Review type icon filter bar
A chunky filter bar with an "all" button and icon buttons that narrows a grid of review cards.

## What it is
A toggle-button group that shows only the reviews of one kind: music, films, TV or games. Icons are inline SVG.

## Seen on
[herotrap.neocities.org](https://herotrap.neocities.org/): a filter bar with an all button and icon buttons for music, movie, TV and game reviews. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-review-type-icon-filter-bar` root
- `__title`, `__bar`, `__label`, `__btn` (with `data-type`), `__count`
- `__list`, `__item` (with `data-type`), `__tag`, `__stars`

## Customise
| Token | Meaning |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-paper`, `--ik-chip` | surfaces |
| `--ik-ink`, `--ik-line` | text and outlines |
| `--ik-accent`, `--ik-accent-ink` | active state |
| `--ik-width` | widget width |

Slots: title, review cards, buttons. To add a type, add a button and cards sharing its `data-type`.

## Behaviour
Clicking a button hides cards of other types and updates the count. The last choice is remembered in `localStorage` (`ik:review-type-icon-filter-bar`). Cards pop in softly; reduced motion removes that.

## Accessibility
Real buttons, `aria-pressed` for state, icon-only buttons carry labels, the count is a status region, focus ring is visible.

## Remix ideas
- Recipe filter by meal with food icons.
- Sticker-sheet filter in pastel kawaii.
- Terminal-style `grep` prompt with green text buttons.

From 640px wide the cards tighten (smaller padding and type) so all six fit a 600px-tall window.
