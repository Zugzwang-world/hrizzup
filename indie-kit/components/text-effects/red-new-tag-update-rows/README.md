# Red NEW tag on update rows
Small red NEW badges beside the latest dated updates.
## What it is
A table of dated updates. Add the `--new` modifier and a tag span to mark the freshest rows.
## Seen on
[camo93.neocities.org](https://camo93.neocities.org/): a small red NEW badge by the latest rows of an updates table. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-red-new-tag-update-rows` the table, `__caption`
- `__row` each row, `__row--new` highlighted row
- `__tag` the NEW badge
## Customise
| Token | Meaning |
|---|---|
| `--ik-bg` | table colour |
| `--ik-tag-bg` | badge colour |
| `--ik-tag-text` | badge text |
| `--ik-head` | caption colour |
| `--ik-blink` | pulse period |

Slots: rows, dates, tag word.
## Behaviour
CSS only. The tag blinks dim and back (a stepped pulse, no fade) every 1.6 seconds (`--ik-blink`); reduced motion makes it static.
## Accessibility
Semantic table; the tag is real text.
## Remix ideas
- Green UPDATED stars.
- Pixel sparkle badge.
- Handwritten circle-and-arrow.
