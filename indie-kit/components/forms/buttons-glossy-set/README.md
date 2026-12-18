# Glossy candy buttons
Shiny pill buttons with a curved gloss highlight, a hard drop edge and five candy colourways that press down.

## What it is
The late-2000s "make it look like wet candy" button: a vertical gradient, a pale gloss blob on the top half, a solid lip underneath and a coloured glow. On press the button sinks onto its lip.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-buttons-glossy-set` - every button; tokens live here
- `::before` - the gloss highlight, layered under the label (the button uses `isolation: isolate` and the highlight sits at `z-index: -1`) so text stays crisp
- colourways `--aqua` (default tokens), `--lime`, `--pink`, `--amber`, `--grape`
- sizes `--big`, `--small`; `:disabled` greys out

## Customise
| Token | Controls |
|---|---|
| `--ik-top`, `--ik-bottom` | the gradient |
| `--ik-rim` | outline and the hard lip |
| `--ik-glow` | blurred shadow colour |
| `--ik-text`, `--ik-text-shadow` | label |
| `--ik-font`, `--ik-size` | type |
| `--ik-speed` | hover and press speed |

Slots: labels and which colourway each button wears. To make a new colour, set the five colour tokens on a new modifier.

## Behaviour
Pure CSS. Hover brightens, press translates the button down 4px and shrinks the lip. With reduced motion the transitions are removed.

## Accessibility
Native buttons, visible dashed focus ring, white labels with a four-way dark outline shadow so they stay readable over the gloss, disabled via the real attribute.

## Remix ideas
- Matte clay version: drop the gloss, add a noise-free soft inner shadow.
- Chrome silver buttons with a black rim for a space-age link bar.
- Jelly bean shapes: square the corners to 14px and tilt each one 2 degrees.
