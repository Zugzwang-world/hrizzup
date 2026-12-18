# Toybox icon rows
A toybox index: rows of small animated icons each over a lowercase label, under a title and an updated note with wings.

## What it is
A cheerful index page for a pile of downloads or goodies. Every category is a little looping animation (bouncing ball, spinning star, swinging pendulum and so on) drawn in inline SVG, so there are no gif files.

## Seen on
- [cinni.net/toybox](https://cinni.net/toybox/): categories in rows, each an animated icon with a lowercase label, and an updated note flanked by small wings. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-toybox-icon-rows` - root box
- `__title`, `__updated` (with two `__wing` SVGs) - heading and update note
- `__grid` - list of items; `__item` - a link holding an `__icon` (modifier per animation) and a label
- `__foot` - closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | box background |
| `--ik-border`, `--ik-border-alt` | solid and dashed borders |
| `--ik-title`, `--ik-label`, `--ik-accent` | colours |
| `--ik-wing` | wing colour |
| `--ik-font` | font |
| `--ik-icon-size`, `--ik-anim-time` | icon size and speed |

Slots: the update line, each label and link.

## Behaviour
CSS only. Hovering or focusing an item highlights it. Reduced motion freezes the icons.

## Accessibility
Real links, decorative icons hidden from screen readers, visible focus colour change.

## Remix ideas
- Pixel-art gif look using `steps()` timings.
- Dark gothic toybox with flickering candles.
- Sticker-sheet grid with peeling corners.
