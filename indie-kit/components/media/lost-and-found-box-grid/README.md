# Lost and found box grid
Two rows of five drawn thumbnails in a cardboard lost-and-found box; tap one to read its tag and claim it.

## What it is
A picture grid staged as a cardboard box of forgotten things. Each thumbnail is a small drawn object hanging on a string with a tag.

## Seen on
[angelogistics.neocities.org](https://angelogistics.neocities.org/): two rows of five thumbnails framed as a lost and found box. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-lost-and-found-box-grid` - root
- `__label` - taped box label
- `__grid`, `__cell`, `__item` - the 5 by 2 grid of buttons
- `__art`, `__tag` - drawing and name tag
- `__desk`, `__msg`, `__claim` - description line and claim button
- `__item--claimed` - greyed with a stamp

## Customise
| Token | Controls |
|---|---|
| `--ik-box`, `--ik-box-dark` | cardboard and edge |
| `--ik-label`, `--ik-tag`, `--ik-ink` | paper and ink |
| `--ik-string` | string and claim colour |
| `--ik-font`, `--ik-label-font` | fonts |
| `--ik-wobble` | hover speed |

Slots: replace the SVG inside each button; set `data-name` and `data-where`.

## Behaviour
Selecting a thumbnail lifts it and shows its note. Claim stamps it and puts it back again on a second press. Nothing is stored. At narrow widths the grid becomes two columns. Reduced motion removes the lift.

## Accessibility
Buttons with names, `aria-pressed`, a live region for messages and visible focus.

## Remix ideas
- A school cloakroom with coat hooks and name tapes.
- A cosy attic trunk with dusty photographs.
- A space-station salvage bin with glowing parts.
