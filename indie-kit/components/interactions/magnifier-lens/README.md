# Magnifier lens
A brass magnifying glass that follows the pointer over a treasure map and reveals fine print.

## What it is
A picture with a round lens that shows a magnified copy of whatever is underneath. The demo map hides jokes in text too small to read until the glass passes over them. Works for maps, photos, price lists or secret messages.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-magnifier-lens` - root, tokens and `data-ik-zoom` / `data-ik-size`
- `__hint` - the instruction line
- `__view` - focusable frame that receives pointer and keys
- `__scene` - the picture being magnified (an inline SVG map here)
- `__glass` - the brass rim and handle; `__zoom` is the round window inside it
- `__clone` - the magnified copy of the scene, built by the script
- `__secret` - SVG text that only shows inside the lens
- `__sr` - plain-text version of the secrets for screen readers

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | map lettering |
| `--ik-paper`, `--ik-ink` | paper and ink colours |
| `--ik-sea`, `--ik-land`, `--ik-trail` | map colours |
| `--ik-rim`, `--ik-rim-dark`, `--ik-handle` | brass and wood of the glass |
| `--ik-glass-glare` | the highlight on the lens |

Slots: the hint text, anything inside `__scene` (swap the SVG for a photo; mark hidden bits with `__secret`), `data-ik-zoom` (magnification) and `data-ik-size` (glass diameter in px).

## Behaviour
On load the script clones `__scene` into the lens and, on every move, scales and shifts the clone so the point under the glass sits at the lens centre. Mouse users just hover; touch and pen users press and drag. Nothing is stored. Nothing animates, so reduced motion needs no change.

## Accessibility
The frame is focusable: arrow keys move the glass (Shift for bigger steps) and `+` / `-` change the zoom. The clone is `aria-hidden`; the secrets are also written out in a visually hidden paragraph. The frame sets `touch-action: none` so dragging does not scroll the page.

## Remix ideas
- A spot-the-difference photo where the lens shows the retouched version.
- A detective's desk: a fingerprint card where the glass reveals tiny handwritten notes.
- A night-vision lens: green tint and noise inside, dark picture outside.
