# Colour swatch picker
A chunky 16-colour palette window with named swatches, a hex box and a live preview card that takes on the chosen colour.

## What it is
The "choose your colour" box from profile editors and old paint programs. Pick a swatch or type a hex code and the preview card repaints.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-colour-swatch-picker` - root window; the script sets `--ik-accent` on it
- `__title` - title bar
- `__grid` and `__swatch` - radio group of buttons built from `COLOURS` in `script.js`
- `__readout`, `__chip`, `__name`, `__hex` - current colour display and hex input
- `__preview`, `__ptitle`, `__ptext`, `__pbtn` - sample card

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-face`, `--ik-light`, `--ik-shadow`, `--ik-dark` | bevelled window colours |
| `--ik-text` | text colour |
| `--ik-title-bg`, `--ik-title-text` | title bar |
| `--ik-swatch-size` | swatch size |
| `--ik-accent` | chosen colour; read it from the root to restyle your own page |

Slots: title, the colour list (hex and name pairs), preview text, `data-ik-default`.

## Behaviour
Clicking, arrow keys or a valid 6-digit hex sets the colour, updates the name ("Custom mix" for typed colours) and stores it in `localStorage` under `ik:colour-swatch-picker`. No animation.

## Accessibility
Swatches are `role="radio"` in a radiogroup with a roving tabindex and arrow-key support; each has a name and hex in its label. Invalid hex is flagged with `aria-invalid`. Preview text colour is chosen for contrast.

## Remix ideas
- A pastel sticker sheet where swatches are round gummy dots.
- A 3-slot "hair, skin, outfit" dress-up colour chooser.
- A terminal theme chooser with phosphor green, amber and ice blue.
