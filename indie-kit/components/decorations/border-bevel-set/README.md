# Bevel box borders
Six bevelled boxes - outset, inset, ridge, groove, a 1995 window frame and a sunken text field - plus pressable buttons.

## What it is
The old "3D" borders of web 1.0: boxes that look raised, sunken, carved or ridged. The first four use the browser's own border styles on a tinted face; the window and field versions build an exact two-tone bevel from explicit light and dark colours. The two buttons flip their bevel while pressed.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-border-bevel-set` - the box (outset by default); holds the tokens
- `--outset`, `--inset`, `--ridge`, `--groove` - native border styles
- `--window`, `--field` - hand-made two-tone bevels
- `__title`, `__text` - content
- `__button` - add to a `<button>` for the pressed effect
- `__grid`, `__row` - layout of the set; `[data-ik-status]` marks the box that shows button messages
- `.ik-demo__window`, `.ik-demo__titlebar` - the grey demo window, outside the snippet

## Customise
| Token | Controls |
|---|---|
| `--ik-edge` | base colour the browser shades for the native borders |
| `--ik-width` | bevel thickness |
| `--ik-face` | fill of the box |
| `--ik-fg` | text colour |
| `--ik-light`, `--ik-dark` | highlight and shadow edges of window and field |
| `--ik-pad` | inner padding |
| `--ik-font` | font stack |

Slots: title, text, button labels, and each button's message in `data-ik-say`.

## Behaviour
Buttons use `:active` to swap the bevel and nudge the label 1px, like a real press. A small script copies a pressed button's `data-ik-say` text into the field box (`[data-ik-status]`), which is a polite live region. Nothing is stored. No motion, so reduced motion changes nothing.

## Accessibility
Buttons are real `<button>`s with a dotted focus ring. Text sits at high contrast on every face.

## Remix ideas
- A dark-mode bevel with neon-lit light edges.
- Chunky 12px ridge boxes in wood-grain brown for a craft-fair page.
- A full desktop of bevelled windows with a tiled title bar.
