# Stamp wall (99x56)
A dense grid of 60 tiny perforated stamps, each exactly 99 by 56 pixels.

## What it is
A collector's drawer of little stamps: ten pixel icons (cat, ghost, mushroom, cherry and friends) in twelve palettes and four layouts, with invented captions. Every stamp is a self-contained inline SVG, so the wall needs no image files.

## Seen on
[y2kid.xyz](https://y2kid.xyz/): about sixty small stamps and badges in a dense grid. Ours is an original rebuild of the idea, with our own art and captions.

## Anatomy
- `.ik-stamp-wall-99x56` - root, one per stamp (a list item)
- `--p1` to `--p12` - palette classes; `--l0` to `--l3` - layout (icon left, icon right, icon over caption, big icon with number)
- `__bg`, `__in`, `__edge` - face, dotted inner line, perforated edge
- `__t` - lettering; `__o`, `__f`, `__h`, `__d` - icon outline, fill, highlight, dark
- `__grid`, `__drawer`, `__head` - the demo's grid and frame

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | perforation colour, match the page behind the wall |
| `--ik-ink` | icon outlines on light stamps (dark stamps outline in their own `--s-fg`) |
| `--ik-font` | caption font |
| `--ik-hover-lift`, `--ik-tilt` | the hover wiggle |

Palettes live in the `--pN` classes as `--s-bg`, `--s-fg` and `--s-ac`; the dark ones (p2, p4, p7, p11) also set `--s-ink` so outlines stay visible. Keep each caption true to its picture (hearts get soft words, mushrooms get damp ones). Slots: add or remove list items; edit the text inside the `<text>` and the `aria-label`.

## Behaviour
CSS only. A stamp lifts and tilts in three steps when hovered. With reduced motion it stays put.

## Accessibility
Each stamp is `role="img"` with a label. They are not links, so the wall adds no tab stops. Captions sit at high contrast on their stamp faces.

## Remix ideas
- Make every stamp a link and turn the wall into a friends-and-webrings page.
- Postage-stamp look: larger perforations, a wavy postmark over the corner.
- A dark mode wall where each stamp glows faintly on hover.
