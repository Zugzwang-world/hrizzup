# CD jewel case
A clear plastic CD case that opens to a flipping booklet and a spinning disc, all drawn in CSS and SVG.

## What it is
A 3D-ish jewel case: the front cover swings open on its hinge to show a paper booklet (tracklist, thanks) and the disc in its tray. Good for an album page, a mixtape or a "my band" section.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cd-jewel-case` - root, holds the tokens
- `__case` - the 3D stage; `__tray` the right half; `__disc` (with its printed face, the `__print` SVG with text on a circular path) and `__hub` the clear centre ring
- `__lid` - the hinged cover; `__front` is the artwork side (`__art`, `__band`, `__title`, `__glare`)
- `__booklet` - the back of the lid, holding `__page` sections and `__pageno`
- `__bar` and `__btn` - the open, page and spin buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-size` | width of one half of the case |
| `--ik-plastic`, `--ik-plastic-edge` | the clear plastic edge colours |
| `--ik-tray` | black tray colour |
| `--ik-paper`, `--ik-ink`, `--ik-accent` | booklet paper, text and highlight |
| `--ik-btn-bg`, `--ik-btn-ink` | button colours |
| `--ik-flip-time` | how long the hinge takes |
| `--ik-font` | UI font |

Slots: the cover SVG, band and title text, the disc print SVG, the booklet pages (add or remove `__page` blocks), the spine line, the round price sticker on the front (`__sticker`, decorative).

## Behaviour
Open/Close toggles a modifier class on the root. Page buttons show one booklet page at a time. Spin toggles a looping disc rotation. Nothing is stored. With reduced motion the case jumps open and the disc does not spin.

## Accessibility
All controls are real buttons with visible focus; the open button reports `aria-expanded`, spin uses `aria-pressed`, the page counter is a polite live region. Cover art is decorative.

## Remix ideas
- A pastel kawaii case with a heart-shaped disc and glitter-pen booklet.
- A black metal digipak look: matte black, silver type, gothic booklet.
- A burned-CD-R version with marker handwriting on a plain silver disc.
