# Floating boxes in a void
A few small glowing boxes drift on a dark starry void, with a moon and a lot of empty space on purpose.

## What it is
The opposite of a dense page: five small boxes placed on a grid across a night sky, each bobbing slowly at its own speed. The emptiness is the design. The nav box, the intro, a sky note and a "now" box are all there is.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-floating-boxes-void` - the void and grid
- `__sky`, `__moon` - background layers
- `__box` plus `--hello`, `--nav`, `--note`, `--now`, `--sign` - each floating box
- `__title`, `__label` - headings

## Customise
| Token | Controls |
|---|---|
| `--ik-void` | deep background colour |
| `--ik-void-glow` | background glow colour |
| `--ik-box-bg` | box heading or panel background |
| `--ik-box-line` | box outline and glow |
| `--ik-text` | body text colour |
| `--ik-accent` | accent colour for headings and links |
| `--ik-star` | star colour |
| `--ik-font` | main font stack |
| `--ik-font-mono` | monospace font stack |
| `--ik-drift` | floating speed |

Slots: greeting; nav links; sky note; now box; sign-off.

## Behaviour
No script. CSS keyframes drift each box a few pixels; delays differ so they never move together. Below 640px the boxes stack in a column. Reduced motion stops the drift and twinkle.

## Accessibility
The star layer is aria-hidden; the nav is a labelled nav; the drift is gentle and stops with reduced motion.

## Remix ideas
- Deep-sea version with bubbles and bioluminescent boxes.
- Pastel sunrise sky with cloud-shaped boxes.
- Terminal void with only monochrome boxes and a green cursor.
