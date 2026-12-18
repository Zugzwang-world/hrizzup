# Three footer badges
A tray of three pixel-drawn 88x31 badges: a site tag, a generator badge and a host badge.

## What it is
The classic trio at the bottom of a personal site: "this is my site", "this is how I made it" and "this is where it lives". Our badges are inline SVG pixel art blown up 2.4 times, so the demo reads at screenshot size. Pick one and its link-back code appears in a box with a copy button.

## Seen on
- [zumi.neocities.org](https://zumi.neocities.org/): three small image buttons for the site's own tag, a generator badge and a hosting badge. Ours is an original rebuild of the idea, with invented names and art.

## Anatomy
- `.ik-site-badges-three-buttons` - root board
- `__title` - heading
- `__tray` / `__slot` - the list and its three items; the tray's thick bottom border is the shelf they stand on
- `__badge` - the button wrapping one inline SVG drawn on an 88 by 31 grid
- `__kind` - the small caption under each
- `__drawer` with `__hint`, `__code`, `__copy`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-scale` | size multiple of the 88x31 grid (2.55 by default) |
| `--ik-board`, `--ik-ink`, `--ik-edge` | board colours |
| `--ik-code-bg`, `--ik-code-fg` | the code box |
| `--ik-accent` | selection and copy button |
| `--ik-shelf` | the wooden shelf under the tray |

Slots: edit the SVG rects and text of each badge, and the `data-ik-code` snippet on its button.

## Behaviour
Choosing a badge shows its snippet and a copy button; the clipboard is used when available, otherwise the code is selected for manual copy. Nothing is stored. Hover bounce is removed under reduced motion.

## Accessibility
Badges are buttons with descriptive labels and `aria-pressed`. The code box is plain text. Focus rings are thick; the instructions are announced politely.

## Remix ideas
- Dark-mode set with neon outlines, scaled down to the true 88x31 size in a footer.
- Pastel kawaii trio with heart-shaped corners and sparkles.
- Add a fourth "best viewed with" badge and a random-order shuffle button.
