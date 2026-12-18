# Gradient frames
Four decorative frames - glossy aqua, gilt picture frame, sunset and shifting holo - built like a nine-slice: border, fill and corner jewels.

## What it is
A panel framed by a thick border made of a gradient, so the colours flow around the corners. Each frame carries a small inline SVG emblem (bubbles, a pickle portrait, a sunset, a holo star) floated beside its title. Four jewels sit on the corners (the gilt frame's solid sides cover them). The gilt variant swaps the gradient for four differently lit sides, which gives the real mitred corners of a picture frame.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [incessantpain.neocities.org](https://incessantpain.neocities.org/) - Thumbnails sit in frames made from a shared overlay image, with two alternate overlays for different rows.

## Anatomy
- `.ik-border-gradient-frame` - the frame (aqua by default); holds the tokens
- `--aqua` (adds a glass gloss `::before`), `--gilt`, `--sunset`, `--holo`
- `__title`, `__text` - content
- `__gallery` - demo layout only

## Customise
| Token | Controls |
|---|---|
| `--ik-b` | border thickness |
| `--ik-radius` | outer corner rounding |
| `--ik-frame` | the frame gradient (or `none` with explicit `border-color`) |
| `--ik-fill` | panel fill |
| `--ik-fg`, `--ik-title` | text colours |
| `--ik-jewel` | corner jewel colour |
| `--ik-glow` | outer glow colour |
| `--ik-speed` | seconds per sheen loop (holo) |
| `--ik-font` | font stack |

Slots: title and text.

## Behaviour
CSS only. The holo frame slides its gradient slowly; reduced motion stops it.

## Accessibility
Text stays at 4.5:1 or better against the dark fills; the frame is decoration, nothing is focusable. The sheen is slow and stops under reduced motion.

## Remix ideas
- Oxidised bronze with rivets at the corners.
- A candy-pink and mint frame for a bakery page.
- Neon tube frame: thin double border with a strong coloured glow.
