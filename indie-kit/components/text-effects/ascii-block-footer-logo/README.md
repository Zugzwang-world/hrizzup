# ASCII block footer logo
A big block-character site name used as the page footer, shaded row by row, with tagline, links and a lamp-colour switch.
## What it is
The site name "MOTHLAND" is drawn in a 5-row font made of solid block characters inside a `<pre>`, each row a different colour so it looks lit from above. It scales with the footer's width, and sits over a tagline, links and fine print.
## Seen on
Observed on [exo.pet](https://exo.pet/): a large block-character logo closes the page. Ours is an original rebuild of the idea with our own lettering and name.
## Anatomy
- `.ik-ascii-block-footer-logo` - root footer, holds tokens and `data-ik-themes`
- `__sr` - visually hidden heading with the real name
- `__art` and `__row` - the `<pre>` with one span per logo row
- `__tag`, `__links`, `__fine` - tagline, link row, fine print
- `__swap` - button that cycles the colour themes
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-block-font` | footer text face and the block-letter face |
| `--ik-bg`, `--ik-border` | footer background and rule |
| `--ik-row-1` to `--ik-row-5` | the colour of each logo row |
| `--ik-shadow`, `--ik-glow` | block shadow and halo |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-sweep-time` | light sweep length (3s to 10s) |

Slots: replace the five `__row` lines with your own name drawn in block characters (keep every row the same length and adjust the `3.3cqw` size to 150 divided by the column count), and edit the tagline, links and fine print.
## Behaviour
The button cycles the three colour sets through `data-ik-theme` and remembers the choice in `localStorage` under `ik:ascii-block-footer-logo`. A soft light sweeps across the blocks every few seconds; reduced motion turns it off.
## Accessibility
The art is `aria-hidden`; a hidden heading gives the name. Contrast is high on the dark footer. The button and links show a focus outline. Nothing flashes.
## Remix ideas
- A pastel cloud-white footer with pink-to-blue rows and a sparkle sweep.
- Tape-label look: black blocks on a yellow hazard stripe for a workshop site.
- A two-line logo using half-block characters for a sharper pixel font.
