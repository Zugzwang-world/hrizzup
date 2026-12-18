# Pixel frame with credit plaque
A bevelled wooden frame around a pixel drawing, with a pinned museum placard that opens to show the artist's copyright and a copy-credit button.

## What it is
A way to show off a piece of your own art while saying clearly who made it: a chunky
wooden frame with hand-set bevels, a small pixel drawing on a cream mat, and a pinned
paper placard underneath. A little "© year" tag slides out of the frame's corner on hover
or focus, and the placard opens to the full credit and reuse terms.

## Seen on
- [bedr00mz.neocities.org](https://bedr00mz.neocities.org): the front-page artwork carries a dated copyright credit for its artist. Ours is an original rebuild of the idea, with our own drawing, words and invented artist.

## Anatomy
- `.ik-pixel-frame-credit-plaque` (a `<figure>`): the whole piece.
- `__frame`: the bevelled frame and mat; `__art` is the inline SVG drawing (`__sky`, `__dusk`, `__sun`, `__star`, `__roof`, `__window`, `__window--dim`, `__cat`).
- `__corner`: the sliding "© year" tag.
- `__plaque` (a `<figcaption>`): `__title`, `__by`, `__toggle`, and the hidden `__more` panel with `__copy` and `__note`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-frame` | frame wood, main face |
| `--ik-frame-light` | frame bevel catching the light |
| `--ik-frame-dark` | frame bevel in shadow |
| `--ik-mat` | mat board around the drawing |
| `--ik-card` | placard paper |
| `--ik-ink` | text, roofs and cat |
| `--ik-accent` | pin, corner tag and button hover |
| `--ik-sky` | drawing sky |
| `--ik-glow` | lit windows and setting sun |
| `--ik-font` | placard serif |
| `--ik-font-mono` | year, buttons and tag |
| `--ik-speed` | corner tag slide speed |

Slots: the drawing (swap the SVG for your own; keep the `aria-label` honest), the title and year, the artist line, the full credit paragraph, and `data-ik-open="true"` to show the credit open at first.

## Behaviour
- "who drew this?" opens and closes the credit panel.
- "copy credit line" copies the title and first sentence of the credit to the clipboard; if the browser refuses, it shows the line so it can be copied by hand. Nothing is stored.
- The corner tag slides in on hover or keyboard focus; reduced motion makes it appear without sliding.

## Accessibility
The drawing is an image with a written description. Both controls are real buttons with a visible focus ring, the toggle reports `aria-expanded`, and the copy result is read out politely. All text is dark ink on cream paper, well above 4.5:1.

## Remix ideas
- "Make it a gold gallery frame with a brass engraved plaque and a tiny spotlight above it."
- "Turn it into a polaroid taped to a corkboard, with the credit hand-written on the white strip."
- "Give it a 90s window border instead of wood, with the credit in a status bar along the bottom."
