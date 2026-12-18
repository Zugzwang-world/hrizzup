# Signature squiggle
A hand-drawn sign-off that writes itself at the end of a letter.

## What it is
A letter on airmail-bordered paper ends with a signature drawn as an SVG line that writes itself, then underlines, then dots its i. Three hands (loopy, spiky, hearty) and three inks can be tried, and "Sign again" replays the writing.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-signature-squiggle` - root, tokens, `data-ik-sig` (hand) and `data-ik-ink`
- `__letter` - the paper (`__date`, `__text`, `__ps`)
- `__sign` - holds one `__svg` per hand (`--loopy`, `--spiky`, `--hearty`); inside, `__stroke`, `__stroke--under` and `__dot`
- `__tools` - `__group` radios, `__btn` replay button
- `--signing` - class the script toggles to run the drawing

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-text` | letter |
| `--ik-ink`, `--ik-ink-navy`, `--ik-ink-black`, `--ik-ink-plum` | ink |
| `--ik-airmail-a`, `--ik-airmail-b` | border stripes |
| `--ik-draw` | writing time |
| `--ik-font` | handwriting font |

Slots: the letter text and the paths. Give each stroke `pathLength="1"` and the animation works for any drawing.

## Behaviour
The strokes are animated with dash offsets. The script restarts the drawing on load, after a hand or ink change and on "Sign again". No storage. Reduced motion skips the writing.

## Accessibility
The signature is one `role="img"` with a label naming the signer. Pickers are native radios with focus styles. The ink colours all clear 4.5 to 1 on the paper.

## Remix ideas
- A wax-seal and ribbon closing for a wedding invitation.
- Chalk signature on a blackboard with a dusty eraser button.
- A gel-pen glitter signature on a pastel diary page.
