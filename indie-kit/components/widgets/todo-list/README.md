# Todo list
A spiral-notebook checklist that remembers your items in the browser.

## What it is
Lined notebook paper with a red margin and punched rings. Add things, tick them off with a hand-drawn check, delete one, scribble out everything finished, or start a fresh page.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [caramelfevers.neocities.org](https://caramelfevers.neocities.org/home) - A public bulleted to-do list of planned site features.
- [cloverstar.neocities.org](https://cloverstar.neocities.org/) - To-do heading at the bottom, currently empty.
- [gamera.neocities.org](https://gamera.neocities.org/) - Star-bullet to-do with finished items struck out.
- [kelprot.neocities.org](https://kelprot.neocities.org/home.html) - Short four-item todo list on the page.
- [nenrikido.neocities.org](https://nenrikido.neocities.org/) - Struck-through and open items, each with a new gif.
- [nyaa.neocities.org](https://nyaa.neocities.org/) - Static to-do list with struck-through finished items.

## Anatomy
- `.ik-todo-list` - root, tokens
- `__rings` - the spiral holes; `__head` with `__title` and `__tally`
- `__form` with `__input` and `__add`
- `__list` of `__item`: `__label` wraps `__check` (real checkbox), `__box` (the drawn box) and `__text`; `__del` removes it
- `__empty` message and `__foot` with `__link` buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper` | paper colour |
| `--ik-line`, `--ik-margin` | ruled lines and margin |
| `--ik-ink`, `--ik-done` | text and finished-item colour |
| `--ik-pen` | accent: ticks, strike-through, button |
| `--ik-ring` | binder ring colour |
| `--ik-size` | base text size (rows stay 39px, so change both if you resize) |

Slots: heading text, placeholder, the `SEED` list in script.js.

## Behaviour
Items are saved to `localStorage` under `ik:todo-list` on every change. "Scribble out finished" removes ticked items; "Start a fresh page" restores the sample list. Ticking pops the check mark; reduced motion turns that off.

## Accessibility
Every row is a real checkbox with a label, the drawn box is hidden from assistive tech, delete buttons name their item, and the tally is a polite live region. Focus rings show on all controls.

## Remix ideas
- A grocery list on a paper bag with crayon ticks.
- A dungeon quest log with parchment and wax-seal checks.
- A terminal `[x]` list in green on black.
