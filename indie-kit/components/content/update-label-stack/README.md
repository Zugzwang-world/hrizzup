# Update label stack
Ten stacked changelog lines on ruled notebook paper, each with a small repeated 'update' tag, a one-line note and a dd/mm/yyyy date.

## What it is
A site changelog that repeats a tiny "update" label on every line, followed by what changed and the date, written day first. It sits on lined paper with a margin line and a strip of tape.

## Seen on
[mermaidgrey.neocities.org](https://mermaidgrey.neocities.org/): about ten stacked entries each with a small "update" label, a one-line description and a day/month/year date. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-update-label-stack` - root sheet and tokens
- `__tape`, `__head`, `__title`, `__sort` - decoration, heading and the sort button
- `__list` - an `ol` of `__entry` items; each holds a `__hit` button with `__tag`, `__what` and `__date`
- `.is-read` - read state; `__foot` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-paper`, `--ik-line`, `--ik-margin-line` | paper, ruling and margin |
| `--ik-ink`, `--ik-date` | text and date colour |
| `--ik-tag-bg`, `--ik-tag-ink` | the update tag |
| `--ik-tape`, `--ik-row` | tape colour, row height |

Slots: entry text and date; `data-ik-date` (yyyymmdd) on each `li` drives sorting.

## Behaviour
Sort flips between newest and oldest first. Pressing an entry toggles it read, saved in `localStorage` under `ik:update-label-stack`. No animation.

## Accessibility
Buttons in an ordered list, `aria-pressed` on the sort toggle, polite status line, `time` elements, visible focus rings.

## Remix ideas
- Receipt-paper log with dotted leaders between text and date.
- Terminal `git log` look, with the tag as a green prefix.
- Sticky-note wall with one note per update.
