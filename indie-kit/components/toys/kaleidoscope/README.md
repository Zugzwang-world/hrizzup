# Kaleidoscope
A brass-tube drawing toy where every stroke is mirrored into a wheel of glowing colour.

## What it is
Drag across the glass and each stroke is rotated and mirrored 6, 8 or 12 times around the centre, glowing where lines cross. Pick a palette, clear the glass, or let it paint a looping curve by itself.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-kaleidoscope` - root, tokens and `data-ik-segments`
- `__tube` - the brass ring; `__canvas` - the glass
- `__panel`: `__title`, `__text`, `__group` rows of `__chip` buttons (mirrors, palette) and `__btn` buttons (`__auto`, `__clear`)

## Customise
| Token | Controls |
|---|---|
| `--ik-brass`, `--ik-brass-light`, `--ik-brass-dark` | the tube metal |
| `--ik-glass` | empty glass colour |
| `--ik-panel`, `--ik-ink`, `--ik-accent` | panel, text and selected chip |
| `--ik-font` | text font |
| `--ik-line-width` | stroke width (number) |

Slots: title, instruction text, `data-ik-segments`. Palettes live in `PALS` in `script.js`.

## Behaviour
Pointer strokes are drawn with additive blending so overlaps brighten. Arrow keys move a virtual pen from the centre when the glass is focused. Auto mode runs a `requestAnimationFrame` loop only while switched on and the tab is visible. A starter pattern is painted once at load. Nothing is stored.

## Accessibility
Focusable canvas with a visible outline and arrow-key painting, labelled buttons with `aria-pressed`. Auto painting is off by default; no flashing, only slow colour drift.

## Remix ideas
- Stained-glass cathedral window with dark leading and jewel colours.
- Candy-pastel snowflake maker with 6 fixed mirrors.
- A neon vaporwave tunnel with a sunset gradient behind the glass.
