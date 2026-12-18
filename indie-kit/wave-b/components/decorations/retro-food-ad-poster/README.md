# Retro food ad poster box
A pink "poster" box with a steaming cup icon framing an invented vintage-style dessert advert.

## What it is
A sidebar-style decoration box for a cute personal site: a title bar with a little coffee cup,
then a pretend old magazine advert drawn entirely in CSS and inline SVG (halftone paper, a
yellow starburst, a jiggling jelly on a plate, a dashed clip-and-save coupon) and a caption in
the owner's voice. It is pure decoration, swapped out "every month-ish".

## Seen on
- [shoujolove.neocities.org](https://shoujolove.neocities.org) (middle of the page): a "poster"
  box with a coffee-cup heading icon showing a vintage food advert picture as decoration.

Ours is an original rebuild of the idea: our own code, drawing and invented product copy.

## Anatomy
- `.ik-retro-food-ad-poster`: the box, holds the tokens.
- `__bar`, `__cup` (with `__steam`, `__cup-body`, `__cup-line`), `__title`, `__hearts`: title bar.
- `__body`, `__frame` (a `figure`), `__ad`: the advert on halftone paper.
- `__burst`: rotated starburst badge.
- `__art`, `__jelly`, `__plate`, `__wobble`, `__jelly-body`, `__ridge`, `__shine`, `__cherry`, `__stem`, `__sparkle`: the SVG drawing.
- `__copy`, `__kicker`, `__brand`, `__product`, `__pitch`, `__coupon`, `__scissors`: advert text.
- `__caption`, `__link`: the owner's note under the poster.

## Customise
| Token | What it sets |
|---|---|
| `--ik-box-bg` | box face and coupon background |
| `--ik-box-border` | box border and drop shadow |
| `--ik-bar-bg` | title bar background |
| `--ik-bar-text` | title bar text colour |
| `--ik-paper` | advert paper colour |
| `--ik-ink` | ink for text and outlines |
| `--ik-accent` | headline, jelly and link red |
| `--ik-dot` | halftone dot colour |
| `--ik-burst-bg` | starburst and sparkle yellow |
| `--ik-font-display` | serif for title and headline |
| `--ik-font-body` | font for body copy |
| `--ik-wobble-time` | length of the jelly wobble and steam loop |

Slots: box title, starburst text, kicker line, brand name, product line, pitch, coupon text,
owner caption and link.

## Behaviour
No script. CSS gently squashes the jelly in a slow loop and lets two wisps of steam rise from
the cup icon. Nothing is stored. With reduced motion both animations stop and the drawing stays
still.

## Accessibility
The advert is real text in reading order, so screen readers read it like a small poster; the
cup, hearts, scissors and jelly drawing are `aria-hidden`. The only link has a visible focus
ring. Text meets 4.5:1 on its backgrounds. Reduced motion stops all movement.

## Remix ideas
- "Make it a 1960s space-age soda advert: teal and orange, a rocket instead of the jelly."
- "Turn it into a gothic poster: black paper, bone-white ink, a candle instead of the cup."
- "Make it a 90s cereal box ad with a neon starburst and a toy-inside coupon."
