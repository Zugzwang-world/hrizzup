# Hanging flower pixel dividers
Three pixel-art strips of hanging flowers to divide sections, plus a mossy stump for beside an intro.

## What it is
A small set of decorations drawn pixel by pixel as inline SVG. Each divider is a row of identical tiles that overflows and is clipped to the page width, so it fits any column. The stump is a larger piece of art that sits next to an intro paragraph.

## Seen on
[zhongvie.neocities.org](https://zhongvie.neocities.org/): pixel hanging flowers between sections and a stump by the intro. Ours is an original rebuild of the idea, with our own art.

## Anatomy
- `.ik-hanging-flower-pixel-dividers` - root, on every item of the set
- `--divider` - a strip; `--bell`, `--poppy` and `--wisteria` pick the flower (the class is also the colour variant)
- `--stump` - the stump picture
- `__vine`, `__leaf`, `__petal`... - the colour classes inside the SVG art

## Customise
| Token | Controls |
|---|---|
| `--ik-pixel`, `--ik-stump-pixel` | size of one art pixel |
| `--ik-vine`, `--ik-vine-dark`, `--ik-leaf` | the vine |
| `--ik-petal`, `--ik-petal-dark`, `--ik-petal-light` | the flowers |
| `--ik-wood`, `--ik-ring`, `--ik-moss`, `--ik-cap` | the stump |
| `--ik-sway` | sway time |

Slots: the divider's `aria-label`; how many tiles to repeat (14 fills a wide column).

## Behaviour
CSS only. Each tile swings a degree or two, out of step with its neighbours. With reduced motion the strips are still.

## Accessibility
Dividers use `role="separator"` with a label; the tiles are hidden from assistive tech. The stump has alt text. Nothing flashes.

## Remix ideas
- Frosty icicle dividers and a snowy stump for a winter page.
- Neon cyber vines in magenta and cyan on a black page.
- Hanging paper lanterns and a stone lantern instead of a stump.
