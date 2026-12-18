# Diary entry
An online-journal entry with a calendar date tile, mood face, weather, current music and tags; the mood can be changed.

## What it is
The personal-diary post in the style of old blogging sites: a date tile, a title bar, and a side column of "current mood / weather / music" lines next to the text. The face is drawn in CSS and its expression follows the mood.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [caehdus.neocities.org](https://caehdus.neocities.org/) - Stream-of-consciousness thoughts page linked from a framed heading with flanking stars.
- [humanfinny.neocities.org](https://humanfinny.neocities.org/) - Blog posts headed by weekday and date followed by free text.

## Anatomy
- `.ik-diary-entry` - root; `data-mood` sets the face and mood
- `__head` - `__date` (`__day`, `__month`), `__titles` (`__title`, `__time`)
- `__side` - `__face` (two `i` eyes and a `b` mouth), `__meta` (definition list, with `__mood` and `__sky`), `__picker` mood buttons
- `__text` - paragraphs and `__tags`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-bg`, `--ik-text` | page and text |
| `--ik-accent`, `--ik-accent-dark` | title bar, links, selected mood |
| `--ik-side-bg`, `--ik-border` | details column and dividers |
| `--ik-face` | default face colour |
| `--ik-sky` | weather icon |

Slots: moods are the four buttons plus matching `data-mood` rules; add more by copying a rule block.

## Behaviour
Choosing a mood sets `data-mood` on the root, changes the face and the mood word, and remembers it under `ik:diary-entry:<n>` in `localStorage`. A real diary would set the mood from the post itself.

## Accessibility
Mood buttons use `aria-pressed`. The face is decoration with a label; the mood is also written out. Focus outlines are visible. No animation.

## Remix ideas
- A dreamy pastel version with a hand-lettered date and star stickers.
- A terminal-style "log" entry with timestamp, `mood=` and `weather=` fields.
- A paper diary page with a ribbon bookmark and a coffee-ring stain.
