# Scanlines and CRT overlay
A phosphor-green terminal page under a CRT glass overlay: scanlines, RGB mask, rolling bar, faint flicker and curved vignette, with an on/off switch.

## What it is
A pile of transparent layers that sit over any content and make it look like it is on a tube monitor. Drop the overlay layers into any page; the sample content is an invented dial-up bulletin board.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [frammyjammy.com](https://frammyjammy.com/settings) - Pure-CSS CRT scanlines and radial shadow overlay that can be switched off.
- [itinerae.shop](https://itinerae.shop/) - Scanline background effect.

## Anatomy
- `.ik-scanlines-crt-overlay` - root and tokens
- `__screen` - the content under the glass (`__title`, `__line`, `__menu`, `__cursor`, `__toggle`)
- `__lines` - dark horizontal scanlines
- `__mask` - faint red, green and blue vertical stripes
- `__roll` - a slow bright bar sweeping down
- `__flicker` - a very gentle brightness breathing
- `__glass` - rounded corners and heavy edge vignette
- `--off` - modifier that fades the glass layers away

## Customise
| Token | Controls |
|---|---|
| `--ik-phosphor`, `--ik-phosphor-dim` | text colours |
| `--ik-glass` | screen base colour |
| `--ik-glow` | text glow |
| `--ik-line-dark`, `--ik-line-gap` | scanline strength and spacing |
| `--ik-roll-time` | speed of the bright bar |
| `--ik-warp` | roundness of the glass corners |
| `--ik-font` | font |

Slots: the board name, menu lines, prompt, and `data-ik-effect="off"` to start with the glass off.

## Behaviour
The button toggles the `--off` class and remembers the choice in `localStorage` under `ik:scanlines-crt-overlay`. Everything else is CSS. Reduced motion stops the bar, flicker, jitter and cursor blink; scanlines stay (they are static).

## Accessibility
Overlays are `aria-hidden` and `pointer-events: none`, so they never block clicks. The brightness swing is tiny and slow, well under three per second. Phosphor green on near-black is far above 4.5:1.

## Remix ideas
- Amber monochrome monitor with a warmer glow and a thicker bezel.
- Handheld game screen: four olive greens and a pixel grid instead of scanlines.
- Broken VHS tape: chromatic offset, tracking noise band and a timestamp.
