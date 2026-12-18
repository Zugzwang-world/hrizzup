# Pixel icons set
Ten 12x12 pixel-art icons (heart, star, coin, key and more), each one element drawn with box-shadow pixels, shown as inventory slots.

## What it is
Tiny sprites with no image files: one empty `<span>` per icon whose `box-shadow` list paints every pixel. Change the palette tokens and every icon recolours. The demo presents them as an inventory where you can equip one.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cloverbell.neocities.org](https://cloverbell.neocities.org/) - Small pixel icons and picofday image.
- [gyarutobii.neocities.org](https://gyarutobii.neocities.org/) - Row of twelve identical decorative images as header trim.
- [xiokka.neocities.org](https://xiokka.neocities.org/) - Pixel art pieces and a small widget in the buttons area.

## Anatomy
- `.ik-pixel-icons-set` - one slot (root, a `<button>`); the modifier (`--heart`, `--star`, `--coin`, `--key`, `--mushroom`, `--skull`, `--mail`, `--potion`, `--gem`, `--cat`) chooses the sprite
- `__well` - the 12 x 12 pixel area
- `__icon` - the one-pixel element that casts all the shadows
- `__label` - the name under the sprite
- `--selected` - added by the script for the equipped slot

## Customise
| Token | Controls |
|---|---|
| `--ik-px` | size of one pixel |
| `--ik-k`, `--ik-r`, `--ik-r-dark`, `--ik-y`, `--ik-y-dark`, `--ik-b`, `--ik-b-dark`, `--ik-w`, `--ik-w-dark`, `--ik-n`, `--ik-s`, `--ik-p` | the palette used by every sprite |
| `--ik-slot`, `--ik-slot-edge` | slot colours |
| `--ik-ink`, `--ik-font` | label |
| `--ik-hop-time` | hover hop |

To draw a new icon, copy a block and change which palette variable each pixel uses: `x y 0 0 colour`, with x and y counted in pixels.

## Behaviour
Hover makes the sprite hop. Pressing a slot equips it (a gold border and badge) and unequips the previous one; pressing again unequips. Nothing is stored. Reduced motion removes the hop.

## Accessibility
Slots are buttons with `aria-pressed`, a visible label and a focus ring. The sprites themselves are decoration.

## Remix ideas
- A four-greens handheld-LCD palette for every icon.
- Bigger 16-pixel sprites for a shop page with prices.
- Use the icons as bullet points in a list or as navigation buttons.
