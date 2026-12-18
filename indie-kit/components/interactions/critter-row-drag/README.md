# Critter row (drag me)
A row of seven die-cut character stickers across the top of a page that visitors can pick up and drag anywhere, with a hint line.

## What it is
Seven little invented characters (a frog, a cloud cat, a mushroom, a ghost, a snail, a robot and a moth) line the header of a diary page. A hint line tells visitors they can be picked up. Drag one and it lifts, tilts with your movement and stays where you drop it, even on top of the text.

## Seen on
[kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) has a row of seven character images at the top that visitors can drag, with a hint line. Ours is an original rebuild of the idea, with our own characters and art.

## Anatomy
- `.ik-critter-row-drag` - root and tokens; `data-ik-step` is the arrow key distance in pixels
- `__top`, `__row` - the header band and the list holding the critters
- `__critter` - one draggable button holding an SVG; `--held` while carried
- `__hint` - the hint line (dims once someone has moved a critter, via `--tamed`)
- `__page`, `__post`, `__side`, `__reset` - the demo page content and the "put everyone back" button

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-sky` | page and header colours |
| `--ik-ink`, `--ik-accent` | text, outlines, title and buttons |
| `--ik-sticker` | the white die-cut edge |
| `--ik-size` | size of each critter |
| `--ik-font`, `--ik-hand` | fonts |

Slots: swap the SVGs for your own drawings, edit the hint text, add or remove list items.

## Behaviour
Pointer events handle mouse, pen and touch. Positions are offsets from each critter's place in the row, clamped so none can leave the card, and saved in `localStorage` under `ik:critter-row-drag:<n>`. A tap without movement makes the critter hop. Arrow keys move the focused critter, Shift makes bigger steps, Home or Escape sends it back. With reduced motion the tilt and hop are off.

## Accessibility
Real buttons, a visible dashed focus ring, a keyboard alternative to dragging, the hint attached with `aria-describedby`. Content stays readable because stickers are small and can be moved off it.

## Remix ideas
- Pixel-art monsters on a CRT-green page, with a click that makes each blink.
- Paper dolls with clothes that snap on when dropped over them.
- Make the critters bounce off each other when they collide.
