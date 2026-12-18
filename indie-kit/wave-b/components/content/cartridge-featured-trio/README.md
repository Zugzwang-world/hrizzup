# Cartridge featured trio
Three highlighted post links drawn as chunky game cartridges with label stickers that lift out of the slot on hover.

## What it is
A "start here" shelf for a review site: the newest review, a yearly round-up and a fan-made oddity, each on its own grey plastic cartridge with ridges on top, a paper sticker for the title and gold contact pins along the bottom. The newest one wears a blinking red tag.

## Seen on
[thegameboyabyss.neocities.org](https://thegameboyabyss.neocities.org) (below the intro): three highlighted post links under the welcome paragraph. Ours is an original rebuild of the idea, with our own art and invented posts.

## Anatomy
- `.ik-cartridge-featured-trio` - root, holds the tokens
- `__title` - the heading with little arrow ends
- `__list` and `__item` - the wrapping row of three
- `__cart` - the link, shaped as the cartridge shell (`--alt` flips the clipped corner, `--hack` gives a dashed sticker)
- `__ridges` and `__pins` - the grip lines on top and the contact strip below
- `__sticker` - the paper label holding `__tag` (`--new` blinks), `__name` and `__blurb`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | body and heading fonts |
| `--ik-title-color` | heading and focus outline |
| `--ik-shell`, `--ik-shell-light`, `--ik-shell-dark` | cartridge plastic and bevels |
| `--ik-sticker-bg`, `--ik-sticker-ink` | sticker paper and text |
| `--ik-tag-bg`, `--ik-tag-new-bg`, `--ik-tag-ink` | tags |
| `--ik-pin` | contact pins |
| `--ik-lift-time` | hover lift speed |

Slots: the heading, and for each cartridge its tag, name, blurb and `href`.

## Behaviour
No script. Hovering or focusing a cartridge lifts it in three chunky steps, as if pulled from a slot; the newest tag blinks softly. With reduced motion both stop. The row wraps to one column on phones.

## Accessibility
Each cartridge is a single link whose text reads tag, name and blurb in order; the ridges and pins are `aria-hidden`. Focus shows a dashed outline. Sticker text is dark on cream for strong contrast.

## Remix ideas
- Translucent candy-coloured shells (lime, grape, teal) for a late-90s look.
- Black shells with neon pink stickers for a synthwave blog.
- Turn them into floppy disks with a metal shutter instead of pins.
