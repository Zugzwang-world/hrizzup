# Neighbour owl spotlight
A centred wooden sign with a blinking owl that introduces one neighbour site at a time, and a small round "x" beneath to send the owl away.

## What it is
A friendly pop-up-style box that showcases a single neighbour, with a mascot saying hello. Visitors can ask for another neighbour, follow the link, or close the owl; a faint "call the owl back" link restores it.

## Seen on
Observed on [caramelfevers.neocities.org](https://caramelfevers.neocities.org/home): a centred owl box showcasing a neighbour site, with a small close "x" beneath. Ours is an original rebuild of the idea, with our own owl and invented sites.

## Anatomy
- `.ik-neighbour-owl-spotlight` - root and tokens
- `__box` - the wooden sign
- `__owl` and its SVG parts (`__feathers`, `__belly`, `__ring`, `__eyes`, `__eye`, `__glint`, `__beak`)
- `__sign`, `__hoot`, `__pick`, `__site`, `__blurb`, `__next` - the text side
- `__close`, `__back` - the "x" beneath and the restore link

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-wood`, `--ik-wood-dark` | sign frame |
| `--ik-board`, `--ik-ink` | board and text |
| `--ik-owl`, `--ik-owl-dark` | owl feathers |
| `--ik-eye` | eye colour |
| `--ik-link` | neighbour link |
| `--ik-blink` | blink cycle length |

Slots: the hoot line, the neighbour list (`SITES` in `script.js`).

## Behaviour
Each visit advances to the next neighbour (index saved as `ik:neighbour-owl-spotlight:i`); the button steps through the rest. Closing hides the box until "call the owl back". Reduced motion stops the blink.

## Accessibility
Real links and buttons with focus outlines; the "x" has an accessible name; focus moves sensibly when closing and restoring; the owl is decorative.

## Remix ideas
- A pixel cat in a window for a neon arcade site.
- A pastel bunny on a cloud with a heart close button.
- A gothic raven with candlelit glow.
