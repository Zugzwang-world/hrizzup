# Jiggle badge button row
A wrapping row of ten small animated badge buttons: five real navigation links mixed with five purely decorative, boop-able ones.

## What it is
The classic button shelf. Link buttons are bold colour blocks that jiggle on hover; decoration buttons (swimming fish, pulsing hearts, a rising bubble, a "NEW!" star) only exist to be charming. A glint sweeps across each button in turn. Click a decoration and it wiggles and a tally counts the boops.

## Seen on
[fish2fish.neocities.org](https://fish2fish.neocities.org/mainpage/main.html): a row of about ten small animated buttons, some linking to sections and others decorative. Ours is an original rebuild of the idea, drawn entirely in CSS and text.

## Anatomy
- `.ik-jiggle-badge-button-row` - root `nav`, holds the tokens
- `__list` - the wrapping `ul`
- `__btn` - one button; an `a` for links, a `span` with `data-ik-boop` for decoration; `--home`, `--fish`, `--heart` and so on are colour variants
- `__sr` - hidden description of a decoration for screen readers
- `__note` - the boop tally (`data-ik-count`)

## Customise
| Token | Controls |
|---|---|
| `--ik-btn-w`, `--ik-btn-h` | button size (88x31 scaled up is 132x46) |
| `--ik-edge-light`, `--ik-edge-dark` | bevel |
| `--ik-link-bg`, `--ik-link-color` | link buttons |
| `--ik-deco-bg`, `--ik-deco-color` | decoration buttons |
| `--ik-accent` | current page ring and focus ring |
| `--ik-font` | link font |

Slots: each button's words, link targets, and which ones are decoration.

## Behaviour
CSS runs the glint (staggered by position), the swimming, pulsing and rising effects, and the hover jiggle. The script only counts boops on decoration clicks and retriggers their wiggle; it blocks the demo `#` links from jumping. Nothing is stored. Reduced motion turns every animation off.

## Accessibility
Decorations are not focusable and are described once in hidden text; links have a strong focus ring. Nothing flashes: the glint passes once every few seconds.

## Remix ideas
- Swap to true 88x31 size with pixel-art box-shadow icons for a purist button wall.
- Make the whole row a vertical sidebar stack in a lava-lamp palette.
- Replace the glint with a hologram foil shimmer for a trading-card shop.
