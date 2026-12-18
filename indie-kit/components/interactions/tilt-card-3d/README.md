# Tilt card 3D
A foil collector card that tips toward the pointer, with a moving shine and parallax layers.

## What it is
A big card leans in 3D toward wherever the pointer is. A rainbow foil and a white glare slide across it, and the picture's layers (stars, moon, hero) shift by different amounts so it looks deep. Rests on a slight pose so it never looks flat.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tilt-card-3d` - root, tokens, `data-ik-max` (max tilt in degrees)
- `__caption` - the text column beside the card
- `__scene` - perspective wrapper that listens to the pointer
- `__card` - the focusable card that rotates; `__frame` its paper face
- `__art` with `__layer--sky`, `--moon`, `--hero` - parallax layers
- `__foil` and `__glare` - shine overlays

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and headline fonts |
| `--ik-text` | text colour on the page |
| `--ik-card-w` | card width |
| `--ik-card-edge`, `--ik-card-edge-dark` | gold frame |
| `--ik-card-paper`, `--ik-ink` | card face and ink |
| `--ik-sky-a`, `--ik-sky-b` | sky gradient |
| `--ik-ease` | how softly it settles |

Slots: caption text, card name, blurb and rarity line, and the three art layers.

## Behaviour
The script turns the pointer position over the card into `--ik-rx`, `--ik-ry`, `--ik-gx`, `--ik-gy`, `--ik-px` and `--ik-py`; CSS does the rest. It batches updates with one animation frame, and eases back to its resting pose when the pointer leaves. Nothing is stored. With reduced motion the tilt is cut to about a third and nothing eases.

## Accessibility
The card is focusable and tilts with the arrow keys; Escape or Home lays it flat. It is described with an `aria-label`. Touch can still scroll the page vertically (`touch-action: pan-y`). Shine is decoration only, with no flashing.

## Remix ideas
- A holographic membership ID for a fan club, with a barcode that slides.
- A shiny game-cartridge label in a pixel style.
- A tarot card that tips back to show its reversed meaning in the glare.
