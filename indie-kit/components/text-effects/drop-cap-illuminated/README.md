# Illuminated drop cap
A medieval-manuscript initial: a framed jewel-colour tile with vines and berries, holding a gold-leaf letter that gleams now and then.

## What it is
The first letter of a paragraph, enlarged and floated left like in a hand-copied book. It is built from CSS gradients and a small inline SVG vine, with the letter filled by a gold gradient and a slow glint. The demo is a parchment chronicle with one blue and one red initial, a rubric heading and a margin note.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-drop-cap-illuminated` - root (the page), holds tokens
- `__initial` - the floated tile that holds the first letter; `__initial--red` swaps the tile colour
- `__glyph` - the gold letter itself (real text, so the word reads normally)
- `__vine` - decorative inline SVG (`aria-hidden`)
- `__text` - a paragraph; the rest of the first word follows the initial directly with no space
- `__head`, `__rubric`, `__title`, `__folio`, `__margin` - the manuscript dressing

## Customise
| Token | Controls |
|---|---|
| `--ik-parchment`, `--ik-parchment-edge` | page colours |
| `--ik-ink`, `--ik-rubric` | text and red heading colours |
| `--ik-gold`, `--ik-gold-light`, `--ik-gold-dark` | gold leaf tones |
| `--ik-cap-blue`, `--ik-cap-red` | tile colours |
| `--ik-cap-size` | size of the initial (the tile scales with it) |
| `--ik-font-body`, `--ik-font-head` | fonts |
| `--ik-shine` | seconds between glints |

Slots: the first letter inside `__glyph` and the rest of the word right after the closing `</span>`; the vine SVG can be swapped for any drawing.

## Behaviour
No script. CSS floats the tile and paints the art; the gold glint is a slow background-position animation that rests most of the time. With reduced motion the glint stops.

## Accessibility
The initial is ordinary text inside the paragraph, so screen readers read "In the third year" as one phrase. The vine is `aria-hidden`. The marginal note is decorative. Gold on deep blue or red keeps strong contrast, and the glint never flashes.

## Remix ideas
- A forest-green tile with leaf-shaped vines for a fairy-tale blog.
- A Victorian penny-dreadful initial in black and red with a skull flourish.
- A stained-glass style initial built from coloured wedges.
