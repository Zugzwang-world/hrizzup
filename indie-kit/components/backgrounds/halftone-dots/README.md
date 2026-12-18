# Halftone dots
Comic-print halftone: cyan, magenta and yellow dot screens at print angles that grow across the page and drift slowly, pure CSS.

## What it is
A full-bleed pop-art background. Each ink is a coloured layer multiplied onto cream paper; inside it a soft gradient plus a repeating radial pattern goes through a heavy `contrast()` filter, which turns it into round dots that swell and shrink. No images, no script.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-halftone-dots` - root, the full-bleed paper
- `__ink` (`--cyan`, `--magenta`, `--yellow`) - one rotated colour layer
- `__screen` - the dot field inside an ink
- `__card` - sample comic panel with `__burst`, `__caption`, `__title`, `__text`, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | paper colour |
| `--ik-cyan`, `--ik-magenta`, `--ik-yellow` | the three inks |
| `--ik-line` | outlines and text |
| `--ik-dot` | dot spacing |
| `--ik-speed` | drift cycle length |
| `--ik-font` | display font |

Slots: caption, headline, paragraph, links and the burst word.

## Behaviour
The dot pattern slides one tile per cycle so the loop is seamless. Magenta drifts the other way. Reduced motion stops the drift. Blend modes need a modern browser; older ones show flat colour.

## Accessibility
The layers are `aria-hidden`; the card is black on white. No flashing.

## Remix ideas
- Two-ink newspaper look: black dots on grey-beige, no colour.
- Risograph print: orange and teal dots with slightly misregistered offsets.
- Sunset gradient version where dots shrink toward the horizon.
