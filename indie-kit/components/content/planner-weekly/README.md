# Weekly planner
A spiral-bound week-at-a-glance planner with tick-off to-dos that remember themselves.

## What it is
Seven day boxes on ruled paper with a washi-tape goal, handwriting font and wavy strike-through for finished jobs. Add to-dos to any day and wipe the week to start again.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-planner-weekly` - root and tokens
- `__rings`, `__head`, `__title`, `__goal`, `__reset` - the binding and the header
- `__days` holding seven `__day` articles (`__dayname`, `__list`, generated `__item`s)
- `__add` form: `__input`, `__select`, `__go`, and the `__count` of finished jobs

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line` | paper colour and ruled lines |
| `--ik-ink`, `--ik-pen` | printed text and pen-blue task colour |
| `--ik-accent` | dates, ticks, title |
| `--ik-weekend` | weekend column tint |
| `--ik-tape` | washi tape goal note |
| `--ik-font`, `--ik-head-font` | handwriting and heading fonts |

Slots: the title, goal, the `data-day` articles and their starter `<li>` items (add `data-done="1"` to pre-tick).

## Behaviour
The script reads the starter list from the markup, then builds checkboxes. Ticking or adding saves the week to `localStorage` under `ik:planner-weekly`. "Wipe the week" restores the starter list. No animation.

## Accessibility
Each task is a real checkbox with a label; the form is labelled; the done-count is a polite live region. Layout collapses to two then one column on small screens.

## Remix ideas
- A pastel sticker-book planner with a different emoji sticker for each day.
- A terminal-green "cron schedule" version with monospaced rows.
- A dark gothic bullet-journal with ink-splatter dividers.
