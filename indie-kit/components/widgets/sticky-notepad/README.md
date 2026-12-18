# Sticky notepad
A pinned sticky note you can type on, recolour and tear off, remembered locally.

## What it is
One big sticky note on a cork board with a push pin. Your words and paper colour are saved in the browser as you type; "Tear off" peels the sheet away and gives you a blank one.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sticky-notepad` - root, colour classes `--yellow`, `--pink`, `--mint`, `--sky`
- `__pin` - the push pin
- `__sheet` - the paper, with `__label`, `__text` (textarea) and `__meta` (counter, "saved" flash)
- `__tools` - `__swatches` (`__swatch` buttons) and `__tear`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper`, `--ik-paper-edge` | paper colour and its bottom shading |
| `--ik-ink` | text colour |
| `--ik-pin` | pin colour |
| `--ik-line` | faint writing lines |
| `--ik-tilt` | how crooked the note hangs |
| `--ik-peel-time` | tear-off animation length |

Slots: label, placeholder, `STARTER` text and the colour list in script.js, `data-ik-colour` for the first colour.

## Behaviour
Typing saves `{text, colour}` to `localStorage` under `ik:sticky-notepad` and flashes "saved". Colour buttons change the paper. "Tear off" plays a short peel then empties the note. With reduced motion there is no peel.

## Accessibility
Real textarea with a visible label, swatches are buttons with names and `aria-pressed`, "saved" is a polite live region. Focus rings are thick and white or dashed. Reduced motion stops the peel and the swatch lift.

## Remix ideas
- A pastel kawaii note with a washi tape strip instead of a pin.
- A hacker "sticky note" in neon green on a dark monitor bezel.
- A stack of three notes you can flick between.
