# Fuzzy-date update log
Dated site-update log whose date tiles admit what you forgot: unknown digits show as wobbling ?? tiles with a handwritten shrug.

## What it is
A "what's new" list for a personal site, newest first. Each date is three little tiles (month, day, year). When you can't remember a day, type `??` (or `2?`) in that tile and mark it fuzzy: it turns pink, wobbles gently and gets a handwritten excuse beside it. Honest, lazy and charming.

## Seen on
- [rubbergarage.neocities.org](https://rubbergarage.neocities.org): some update dates there give the day as question marks; this rebuilds that habit as a deliberate design.

## Anatomy
- `.ik-fuzzy-date-update-log` - root card, holds the tokens
- `__title`, `__intro` - heading and the line under it
- `__list` of `__entry` items
- `__date` - holds `__sr` (the date as a sentence, for screen readers) and `__tiles`
- `__part` - one date tile; `__part--fuzzy` for a forgotten one
- `__shrug` - optional handwritten note after a fuzzy date
- `__text` - the update itself

## Customise
| Token | Controls |
|---|---|
| `--ik-card-bg`, `--ik-ink` | card colour, text, border and shadow |
| `--ik-rule` | dashed line between entries |
| `--ik-tile-bg`, `--ik-tile-ink` | known date tiles |
| `--ik-fuzzy-bg`, `--ik-fuzzy-ink` | forgotten date tiles |
| `--ik-note-ink` | intro and shrug notes |
| `--ik-link` | links in entries |
| `--ik-font-body`, `--ik-font-mono`, `--ik-font-hand` | text, tile and note fonts |
| `--ik-wobble-time` | speed of the fuzzy wobble |

Slots: the title, the intro line, and each entry's tiles, optional shrug note, spoken date (`__sr`) and text.

## Behaviour
No script. Fuzzy tiles rock slowly back and forth. With reduced motion they stay still, slightly tilted. Nothing is stored.

## Accessibility
Screen readers hear one plain date per entry ("sometime in November 2026") instead of digits and question marks; the tiles and shrug notes are hidden from them. Links have a dashed focus ring, and all text passes 4.5:1.

## Remix ideas
- "Make the tiles look like a rubber date stamp in purple ink, with fuzzy digits smudged."
- "Turn it into a split-flap board where fuzzy tiles show a spinning blank flap."
- "Give it a pixel-art look: 8-bit tiles, a pixel font stack and a tiny question-mark block for unknown days."
