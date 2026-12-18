# Award ribbons and rosettes
Scalloped prize rosettes with notched tails and a folded banner ribbon; click one to read its citation.

## What it is
Prize ribbons of the village-show kind: a scalloped disc (a 48-point `clip-path`), a lit centre with the place, two notched tails, and a wide banner ribbon with folded ends. They sway gently as if pinned to a wall. Choosing one shows the reason it was won.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-award-ribbons` - root button, one per award; colours `--gold` (default), `--blue`, `--red`, `--green`, `--purple`; `--banner` for the wide ribbon
- `__badge` - the picture box; `__tail` (two), `__disc`, `__ring`, `__mark`
- `__band` - text of the banner
- `__caption` - label under a rosette
- `__citation` - optional element that shows `data-ik-citation`

## Customise
| Token | Controls |
|---|---|
| `--ik-main`, `--ik-dark`, `--ik-light`, `--ik-ink` | the four ribbon colours |
| `--ik-size` | rosette size |
| `--ik-swing`, `--ik-speed` | sway angle and time |
| `--ik-font` | lettering |

Slots: mark, caption, citation, banner text.

## Behaviour
Clicking sets `aria-pressed` (only one at a time), underlines the caption, makes the disc glow and writes the citation into every `__citation` element. Nothing is stored. Only the inner `__badge` sways, so the button itself stays still under the pointer. Reduced motion stops the sway.

## Accessibility
Real buttons with text; selection is exposed with `aria-pressed`; the citation sits in an `aria-live="polite"` region; focus ring is blue and offset.

## Remix ideas
- Satin ribbons with a glossy sheen and gold fringe for a pageant look.
- Pixel-art medals on a dark arcade leaderboard.
- Pressed-paper rosettes in a muted palette for a craft fair page.
