# Animated dividers
Five moving horizontal rules - rainbow, barber pole, scanner, chasing bulbs and a rainbow wave.

## What it is
The animated line that sat between sections on 90s pages, rebuilt in pure CSS. Each is one `<hr>`; pick a style with a modifier class. The base class is the rainbow.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [pixelsafari.neocities.org](https://pixelsafari.neocities.org/) - Animated vine GIFs between sections.
- [artwork.neocities.org](https://artwork.neocities.org/) - Christmas lights, glitter and rainbow strawberry gif dividers.
- [corruptedunicorn.neocities.org](https://corruptedunicorn.neocities.org/) - Animated GIF dividers framing intro and close.
- [feelingmachine.moe](https://feelingmachine.moe/) - Trans-coloured divider gif and png.
- [gify.pet](https://gify.pet/) - Animated frog bar gifs as section separators.
- [keysklubhouse.com](https://keysklubhouse.com/index2.html) - Rainbow-heart GIF dividers between nav blocks.

## Anatomy
- `.ik-divider-animated` - the `<hr>` (rainbow by default); holds the tokens
- `--barber` - diagonal stripes sliding sideways
- `--scanner` - a red streak sweeping back and forth (`::before`)
- `--bulbs` - two sets of lights taking turns (`::before`, `::after`)
- `--wave` - rainbow seen through a scrolling sine mask
- `__page`, `__title`, `__text`, `__note` - demo copy only

## Customise
| Token | Controls |
|---|---|
| `--ik-c1` to `--ik-c5` | the five colours of the rainbow, wave and accents |
| `--ik-light` | white stripe of the barber pole |
| `--ik-bar` | dark base of the scanner and bulbs |
| `--ik-h` | thickness |
| `--ik-speed` | seconds per loop |
| `--ik-width` | line width |
| `--ik-gap` | space above and below |

Slots: none.

## Behaviour
CSS animation only. Nothing blinks faster than once a second; the bulbs swap at about one beat per second. With reduced motion everything stops, and the scanner streak parks in the middle.

## Accessibility
Plain `<hr>`, a separator, not focusable. Motion is slow and fully disabled under `prefers-reduced-motion`.

## Remix ideas
- Hot-pink and cyan only, with a chunky "VHS tracking" wobble.
- A green-phosphor scanning line for a terminal-themed page.
- Candy-cane stripes sliding for a December guestbook.
