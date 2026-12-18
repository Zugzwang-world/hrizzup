# Pixel-bullet link list
A short vertical list of page links, each led by a tiny blinking pixel-art sparkle drawn in pure CSS.

## What it is
The little "where to go from here" menu of a handmade home page. Every link gets its own 5x5 pixel bullet that flips between a plus and a cross, each one out of step with the next so the column twinkles.

## Seen on
- [rubbergarage.neocities.org](https://rubbergarage.neocities.org): text links to the other pages, each with a tiny animated pixel bullet. Ours is an original rebuild of the idea, with our own sprite, colours and wording.

## Anatomy
- `.ik-pixel-bullet-link-list` - root `nav`, holds the tokens
- `__title` - the line above the links
- `__list`, `__item` - the list and one row
- `__bullet` and `__px` - the bullet box and the single pixel whose box-shadows draw the sprite
- `__link` - the link; `__sr` - hidden "(another site)" text for outside links

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the title and links |
| `--ik-text` | title text colour |
| `--ik-link`, `--ik-link-hover` | link colours |
| `--ik-px` | size of one bullet pixel |
| `--ik-bullet-a`, `--ik-bullet-b` | the two sprite colours |
| `--ik-blink-time` | length of one blink cycle |

## Behaviour
CSS only. Each bullet swaps frames with `steps()`, and rows are offset with negative delays.

## Accessibility
Bullets are `aria-hidden`; the outside link carries hidden text saying it leaves the site; with reduced motion the bullets stay still.

## Remix ideas
- Swap the plus/cross for a heart, an arrow or a tiny face by changing the box-shadow pixels.
- Give each row its own `--ik-bullet-a` for a rainbow column.
- Lay the items in a row for a footer menu.
