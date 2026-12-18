# Stamp-topped update log
A site update log on cream paper, headed by a row of ten perforated postage stamps, with postmark-style dates.

## What it is
The "what's new" list of a personal site, dressed up the way collectors do it: a strip of little stamps sits above the entries like a trophy shelf, and every date is inked like a postmark. Newest entry first, with a small "new" tag.

## Seen on
[scenemime.neocities.org](https://scenemime.neocities.org/): the updates section has dated entries under a row of ten stamp images. Ours is an original rebuild of the idea, with our own stamps, words and code.

## Anatomy
- `.ik-stamp-topped-update-log` - root, the paper card, holds the tokens
- `__title`, `__sub` - heading and the line under it
- `__stamps` - the stamp row; each `__stamp` holds a `__pic` (a Unicode picture) and a `__val` (its face value)
- `__entries` - ordered list; each `__entry` has a `__date` (`time`) and a `__note`
- `__new` - the tag on the newest entry
- `__more`, `__link` - the link to older entries

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink` | paper and text colours |
| `--ik-rule` | line between entries |
| `--ik-postmark` | dates, the new tag, the link, the inner frame |
| `--ik-stamp-a` to `--ik-stamp-d` | the four stamp colours, used in turn |
| `--ik-stamp-size` | stamp width |
| `--ik-lift-time` | hover lift speed |

Slots: heading, subtitle, the stamp pictures and values (add or remove `li`s freely), the dated entries, the new tag, the older-news link.

## Behaviour
No script. Stamps wrap onto more rows on narrow screens and lift a little on hover; with reduced motion the lift is instant. Entries stack the date above the note when there is no room beside it.

## Accessibility
The stamp row is decoration and is `aria-hidden`. Entries are an ordered list with real `time` elements, so the dates read properly. The link has a visible focus ring. Red ink on cream is about 6:1.

## Remix ideas
- Swap the stamps for tiny pixel badges earned per update, with a dark terminal palette.
- Airmail edition: red and blue chevrons round the card, dates as round cancellation marks.
- A narrow sidebar version with five stamps and only the three newest entries.
