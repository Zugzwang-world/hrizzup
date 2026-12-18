# Now status note with archive
A bold 'now' panel with the latest status note about rebuilding a site, a progress bar and a way to step back through past statuses.

## What it is
The now-page idea in its plainest form: one sentence block saying what you are doing at the moment, with the date, and a way to see what you said before. A black side column and a highlighter date make it feel like a notebook margin.

## Seen on
- [frills.dev](https://frills.dev/): the latest status note about the site rebuild, with a link to past statuses. Ours is an original rebuild of the idea, with our own words and layout.

## Anatomy
- `.ik-now-status-note-archive` - root and tokens
- `__side` (`__word`, `__who`, `__dot`) - the dark column
- `__when` (`__date`, `__count`) - date line
- `__note` - the current status text
- `__meter` (`__fill`, `__meterlabel`) - progress for the newest status
- `__nav` (`__prev`, `__next`, `__all`) - stepping and archive toggle
- `__past` - the list of statuses, each `li` carrying `data-date`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-bg` | panel colour |
| `--ik-ink` | text and outline |
| `--ik-accent` | bar and link colour |
| `--ik-hi` | highlighter |
| `--ik-side-bg`, `--ik-side-text` | left column |
| `--ik-meter-bg` | bar track |

Slots: name, the statuses (first is the latest), the progress label, and the archive link.

## Behaviour
Older and newer step through the listed statuses, updating the date and the '2 statuses ago' counter. The progress bar only shows for the latest. The archive link shows or hides the whole list. Nothing is stored. Reduced motion stops the live dot pulsing.

## Accessibility
Real buttons that disable at each end; the note area is a polite live region; the bar has a text alternative.

## Remix ideas
- A sticky-note on a fridge, with magnet buttons for older and newer.
- A ship's logbook with handwritten dates and a tide-table progress bar.
- A chat-bubble version where each status is a message and the newest is typing.
