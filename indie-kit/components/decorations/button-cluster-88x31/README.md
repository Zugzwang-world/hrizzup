# Button cluster (88x31)
Link-page groups of 88x31 buttons and stamps, mostly image-only, stacked in labelled panels.

## What it is
A "link garden": five panels (my buttons, friends, stamps, webrings, stuff I use) holding 30 drawn buttons in seven styles (flat, dithered, glossy gradient, icon, striped, neon) and ten palettes, plus four 99x56 stamps. The art is inline SVG with lettering squeezed to fit, so every button is true to the 88 by 31 shape, and each carries a text label for screen readers.

## Seen on
[kelprot.neocities.org](https://kelprot.neocities.org/home.html): clusters of 88x31 buttons and stamps stacked in groups, mostly image-only. Ours is an original rebuild of the idea, with invented sites and our own art.

## Anatomy
- `.ik-button-cluster-88x31` - root on each group panel; `__title` and `__list` inside it
- `__btn` with a style (`--flat`, `--dither`, `--grad`, `--icon`, `--stripe`, `--neon`) and a palette (`--c1` to `--c10`)
- `__stamp` - a 99x56 stamp
- `__b1`, `__b2`, `__bd`, `__t`, `__shine` - SVG parts

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | size of every button |
| `--ik-gap` | gap between buttons |
| `--ik-panel`, `--ik-panel-edge`, `--ik-ink` | the panel |
| `--ik-title-bg`, `--ik-title-fg` | the title bar |
| `--ik-font` | lettering |
| `--ik-shine-time` | length of the hover shine |

Palettes are the `--cN` classes (`--b1`, `--b2`, `--bt`, `--bd`). Slots: titles, button text and `aria-label`, links.

## Behaviour
CSS only. Hovering or focusing a button sweeps a shine across it once; pressing it moves it a pixel. With reduced motion there is no shine.

## Accessibility
Each button and stamp is a link with an `aria-label`; the art is hidden from assistive tech. Focus shows a bright outline.

## Remix ideas
- Pastel kawaii palette with heart-shaped stamps.
- A monochrome terminal wall: green on black, every button a command.
- Add a "copy my button" panel that shows the code under each of yours.
