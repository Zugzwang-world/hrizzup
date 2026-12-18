# Fortune cookie
A vector cookie that cracks into two halves on click and reveals a random original fortune slip with lucky numbers.

## What it is
A tiny toy: click (or press Enter on) the cookie, it snaps in two on a plate, and a paper slip appears with one of twenty daft fortunes and six lucky numbers.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fortune-cookie` - root card and tokens
- `__kicker` - small restaurant-and-table line above the heading
- `__title` - heading
- `__cookie` - the button; inside it `__svg`, `__plate`, `__plate-in`, `__half--l/--r`, `__body`, `__pocket` (the shaded fold inside each half), `__crease`
- `--cracked` - state class on the button
- `__slip`, `__text`, `__numbers` - the paper slip
- `__again` - reset button; `__count` - cookies cracked

## Customise
| Token | Controls |
|---|---|
| `--ik-cookie`, `--ik-cookie-dark` | cookie colours |
| `--ik-plate`, `--ik-plate-line` | plate |
| `--ik-slip` | paper slip |
| `--ik-ink`, `--ik-accent` | text, frame, accent |
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-crack-time` | crack speed |

Slots: title, the `FORTUNES` array, prompt text.

## Behaviour
Click cracks the halves apart with a springy CSS transition, picks a random fortune (never the same twice in a row) and six unique numbers from 1 to 49. A count of cracked cookies is stored in `localStorage` under `ik:fortune-cookie:count`. Reduced motion skips the tween and the slip animation.

## Accessibility
Real buttons with visible focus; label updates after cracking; fortune read through a polite live region; focus moves to the reset button and back.

## Remix ideas
- A haunted version with a cracked skull biscuit and ominous slips.
- Kawaii strawberry macaron that splits open to show a note.
- Pixel-art loot chest that pops open with a rolled scroll.
