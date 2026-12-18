# Icon-tile ticker band
A one-row table band: rows of tiny repeated pixel icons drifting either side of a bold label, like a ticker.

## What it is
The old trick of a one-row table stuffed with the same little icon over and over, with a loud label in the middle. Here the icons are 8x8 pixel sprites that drift in opposite directions on either side of the label, and a caption line sits underneath.

## Seen on
- [ranfren.neocities.org](https://ranfren.neocities.org/main.html): a one-row table of many tiny repeated character icons around a bold label, working as a ticker-like band. Ours is an original rebuild of the idea, with our own sprites.

## Anatomy
- `.ik-icon-tile-ticker-band` - root, tokens and `data-ik-*` settings
- `__table` - the one-row table; `__side` - the two icon cells; `__label` - the bold middle header cell
- `__track` - the strip of icons the script fills and the CSS slides
- `__icon`, `__a`, `__b` - one sprite and its two colours
- `__line` - caption; `__pause` - pause button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | label font |
| `--ik-band-bg`, `--ik-band-border` | band face, border and block shadow |
| `--ik-icon-a`, `--ik-icon-b` | sprite colours |
| `--ik-label-bg`, `--ik-label-fg` | label cell colours |
| `--ik-line-color` | caption colour |
| `--ik-icon-size`, `--ik-speed` | icon size, drift time |

Slots: `data-ik-label`, `data-ik-icon` (`frog`, `star`, `cherry`; add sprites to `ART` in script.js), the caption line.

## Behaviour
The script draws the chosen sprite as SVG pixels, repeats it until the cell is wide enough, and the CSS slides the strip half its length forever. The right side runs the other way. Resizing refills the strips. Nothing is stored.

## Accessibility
Icons are decoration and hidden from assistive tech. The label is a table header cell. The pause button reports its state with `aria-pressed`. With reduced motion the band starts paused and the drift is removed.

## Remix ideas
- Tiny pixel mushrooms around "FORUM NEWS" in a forest palette.
- A black-and-neon version with skulls and a flickering-free glow border.
- Make it a vertical band down the side of a blog with the label turned sideways.
