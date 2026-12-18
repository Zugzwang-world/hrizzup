# Currently: mood and lines panel
A diary-page status box: how I feel, and what I'm eating, drinking, listening to, watching, playing and reading.

## What it is
A spiral notepad with a mood face at the top and six ruled status lines, finished with a rubber-stamp style "last updated". Press the face to change mood, or "new page" to turn to a different set of lines.

## Seen on
- [frammyjammy.com](https://frammyjammy.com/) - a status panel with a mood icon, lines for eating, drinking, listening, watching, playing and reading, and a last-updated stamp. Ours is an original rebuild of the idea; the art and wording are invented.

## Anatomy
- `.ik-currently-mood-lines-panel` - root (`data-ik-updated` holds the starting time)
- `__rings` - spiral binding
- `__mood` - the face button; `__mood-name` the mood word; `__title` the heading
- `__lines` - a `dl` of `dt` (label) and `dd` (value, with `data-line`)
- `__stamp`, `__time`, `__refresh` - the last-updated stamp and the new-page button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-paper`, `--ik-rule`, `--ik-margin` | the notepad |
| `--ik-ink`, `--ik-label` | text colours |
| `--ik-line-h` | ruled line height |

Slots: change the `dd` text, or edit the `MOODS` and `PAGES` lists at the top of script.js.

## Behaviour
Changing the mood or turning the page sets the last-updated time to now. The current choice is kept in `localStorage` under `ik:currently-mood-lines-panel`. Reduced motion skips the fade on a new page. A real site would write the lines by hand or from a feed.

## Accessibility
Uses a description list for label/value pairs; emoji icons are `aria-hidden`; the mood button says what the mood is. Ink on cream has high contrast.

## Remix ideas
- A glossy chat-status look with an animated avatar.
- A terminal "now" file printed with `cat now.txt`.
- A tiny sticky-note version for a sidebar with just three lines.
