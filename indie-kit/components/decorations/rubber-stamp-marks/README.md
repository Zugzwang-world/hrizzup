# Rubber stamp marks
Press inked rubber stamps onto a paper form.

## What it is
A little stamp desk beside an official-looking form. Pick a stamp (rectangular, cat approval or round seal) and an ink, then click the paper: the stamp lands where you click, slightly rotated, with patchy ink and a quick thud. Marks multiply with the blend mode so the form's lines show through.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rubber-stamp-marks` - root, tokens, `data-ik-max` and `data-ik-ink`
- `__defs` - hidden SVG holding the ink-texture filter, the ring path and one `<symbol>` per stamp
- `__tools` - `__group` radio sets for stamp and ink, `__btn` buttons
- `__paper` - the form (`__head`, `__sub`, `__fields`, `__fine`, `__status`)
- `__marks` - layer of `__mark` svgs, with `--approved|cat|round` and ink modifiers

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line`, `--ik-ink` | the form |
| `--ik-red`, `--ik-blue`, `--ik-green`, `--ik-violet` | the four inks |
| `--ik-desk` | tool tray |
| `--ik-font` | typewriter font |

Slots: the form text, and new stamps (add a `<symbol>`, a radio and a `__mark--<name>` width).

## Behaviour
Clicking the paper places the chosen stamp at the pointer with a random tilt of up to 12 degrees. The "Stamp the page" button does the same at set positions for keyboard users. "Wipe clean" removes all marks, and the oldest go once the maximum is reached. Nothing is stored. Reduced motion removes the thud animation.

## Accessibility
Native radios and buttons with visible focus; a status line counts stamps politely; the marks are `aria-hidden` and carry no information a user needs.

## Remix ideas
- A passport page with arrival and departure stamps.
- A teacher's marking set: "Nice work", gold star, "See me".
- A glossy 90s sticker-album page with puffy sticker marks.
