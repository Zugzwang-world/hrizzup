# Twenty neighbour button rail
Twenty CSS-drawn 88x31 friend buttons on two slow sliding belts that stop on hover, with a wall view, a pause switch and a take-my-button box.

## What it is
The friends-and-neighbours button collection, laid out as two gently moving belts so twenty links fit in one tidy strip. Switch to wall view to see them all at once. At the bottom, your own button with the snippet others can copy.

## Seen on
[plasticdino.net](https://plasticdino.net/): about twenty classic 88x31 buttons linking to friends and webring-style neighbours. Ours is an original rebuild of the idea, with invented sites and our own drawn buttons.

## Anatomy
- `.ik-twenty-neighbour-button-rail` - root card
- `__head` (`__title`, `__sub`)
- `__bar` - `__pause`, `__size`, `__readout` (placed before the belts, so the pause control comes first in reading and tab order)
- `__belts` > `__belt` (`--back` runs the other way) > `__track` > `__item` > `__btn` (`--b1` to `--b20`, plus `--mine`)
- `__mine` - `__mine-label`, `__code`
- modifiers on the root: `--paused`, `--wall`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink` | card and text |
| `--ik-edge`, `--ik-belt` | borders and belt strip |
| `--ik-accent` | focus ring |
| `--ik-scale` | button size, 1 to 2.5 (always keeps 88:31) |
| `--ik-speed` | belt loop time, 20s to 80s |
| `--ik-heading-font`, `--ik-font` | fonts |

Slots: each button's text and `--bN` background, links, the heading and the snippet.

## Behaviour
The script duplicates each belt's buttons for a seamless loop (copies are hidden and unfocusable). Hover or focus pauses a belt; Pause belts stops both; Wall view shows every button, no motion. The readout names the button under the pointer or focus. Demo links do not navigate. Nothing is stored. With reduced motion the page starts in wall view.

## Accessibility
Each button is a link with visible text; copies are `aria-hidden`; both toggles use `aria-pressed`; the readout is a status; motion stops on hover, focus, pause and reduced motion.

## Remix ideas
- A single vertical sign-post column with a button per arrow.
- Grayscale buttons that colour up on hover, for a minimalist site.
- Pixel conveyor-belt art with the buttons riding on little carts.
