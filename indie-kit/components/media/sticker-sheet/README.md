# Sticker sheet
A backing sheet of die-cut stickers you can peel off and stick onto a laptop lid, then drag around.

## What it is
Eight original stickers drawn in inline SVG, each with a white die-cut border made of stacked drop-shadows. Click one to peel it from the sheet (its slot stays as a ghost outline) and slap it on the lid at a slightly random angle. Drag to rearrange; peel it off again with Delete.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [lazer-bunny.neocities.org](https://lazer-bunny.neocities.org/toybox) - Dozens of linked pixel thumbnails in loose rows, with hover tooltips.
- [humanfinny.neocities.org](https://humanfinny.neocities.org/) - Sticker collection shown through a sticker-sheet club.
- [nukochannel.neocities.org](https://nukochannel.neocities.org/) - Archive pages of stickers, banners, sets and reactions.

## Anatomy
- `.ik-sticker-sheet` - root, tokens
- `__sheet` with `__title`, `__sub` and `__grid` of `__slot` buttons, each holding an `__art` SVG
- `__lid` - the laptop lid; `__logo`, `__empty`, `__reset`
- `__stuck` - a sticker placed on the lid (built by the script)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-backing`, `--ik-backing-line` | the sheet paper and its cut lines |
| `--ik-ink` | text colour |
| `--ik-outline` | die-cut border colour |
| `--ik-lid`, `--ik-lid-dark` | lid metal |
| `--ik-accent` | focus ring |
| `--ik-sticker` | size of stickers on the lid |

Slots: add a `__slot` button with an SVG to make a new sticker; the lid and sheet text.

## Behaviour
Peeling places the sticker with a short slap animation. Drag with a pointer or move with arrow keys (Shift for bigger steps); Delete or the lid's Peel all off returns stickers to the sheet. Placements are remembered in `localStorage` under `ik:sticker-sheet`. With reduced motion the slap and hover tilt are removed.

## Accessibility
Every sticker is a real button with a name; placed stickers are focusable and explain their keys in their label; the sheet slot disables while its sticker is out.

## Remix ideas
- Holographic foil stickers with a rainbow shimmer that shifts as you drag.
- A skateboard deck instead of a laptop, with grip-tape texture.
- Glow-in-the-dark stickers on a dark bedroom door that brighten on hover.
