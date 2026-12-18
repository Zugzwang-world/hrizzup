# Hover wiggle set
Six playful hover behaviours (wiggle, tilt, grow, jelly, bounce, shake) as paper cards on a zine page.

## What it is
A pure-CSS set of hover, focus and press reactions for links and buttons. Pick the motions you like: the bell wiggles, the photo tilts, the mushroom grows, the jelly squashes and settles, the ball bounces and the alarm clock shakes. Each card is its own root, so a single behaviour can be lifted on its own.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-wiggle-set` - a card (root class on every item) with shared look and tokens
- `--wiggle`, `--tilt`, `--grow`, `--jelly`, `--bounce`, `--shake` - the variants; each adds only its motion and a tape colour
- `__art` - the inline SVG drawing (the part that moves for wiggle, jelly, bounce and shake)
- `__label`, `__note` - heading and caption
- The `__demo-board`, `__demo-title`, `__demo-sub`, `__demo-grid` wrappers exist only for the demo page

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-label-font` | caption and heading fonts |
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-tape` | colour of the strip of tape |
| `--ik-rest` | how far the card sits rotated when idle |
| `--ik-time` | length of one wiggle cycle |

Slots: label, note and the drawing. To reuse a motion on your own element, give it the variant class and keep the `__art` child.

## Behaviour
CSS only. The effects start on `:hover`, `:focus-visible` and `:active`, so keyboard users and anyone tapping on a touch screen get them too. Wiggle, bounce and shake loop while the card is pointed at; jelly plays once. Tilt and grow move the whole card with a springy transition. With reduced motion every movement is removed and the label gets a wavy underline instead.

## Accessibility
Real links, so they are in the tab order with a strong focus ring. Only the drawing moves in most variants, so the words never jiggle. Movement is small and slow (no flashing); reduced motion swaps it for an underline. Text is dark on cream.

## Remix ideas
- Buttons for a spooky page: a ghost that floats, a skull that chatters, a bat that flaps.
- A row of kawaii nav icons that squish like marshmallows.
- A tidy "gentle" version with only grow and tilt for a portfolio navigation bar.
