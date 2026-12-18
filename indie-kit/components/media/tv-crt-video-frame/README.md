# CRT TV video frame
A wood-cabinet CRT television with a channel knob, brightness dial, power button and a burst of static between channels.

## What it is
A video slot dressed as a chunky old television. Each "channel" is a small drawn scene (swap in a real video or image), the glass has scanlines and a curved vignette, and the knob really changes channel with an on-screen display and noise.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/) - A PSP-themed section with around eight YouTube embeds plus one hosted MP4 and navigation arrows instructions.

## Anatomy
- `.ik-tv-crt-video-frame` - root with tokens and `data-ik-static` (static burst in ms)
- `__cabinet`, `__bezel`, `__screen` - wood case, plastic frame, the glass
- `__scene` - one per channel (inline SVG); `data-name` is shown in the on-screen display
- `__noise` - canvas for the static; `__osd` - channel text; `__glass` - scanlines and vignette
- `__panel` with `__knob`, `__dial`, `__grille`, `__power`; `__caption` below

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | caption font |
| `--ik-wood`, `--ik-wood-light`, `--ik-wood-dark` | cabinet finish |
| `--ik-plastic` | bezel colour |
| `--ik-knob` | knob cap and dial colour |
| `--ik-osd` | on-screen display colour |
| `--ik-glow` | halo around the glass |
| `--ik-tv-width` | maximum TV width |

Slots: the scenes (replace an SVG with a `<video>` or `<img>`), each `data-name`, the brand text, the caption.

## Behaviour
The knob steps through the scenes and plays about 650 ms of canvas static (only while the tab is visible). Power collapses the picture to a line and back. The dial changes the screen brightness. Nothing is stored. With reduced motion there is no static, flicker or collapse animation; channels just switch.

## Accessibility
Knob, dial and power are real controls with labels; power reports `aria-pressed`. Each scene has an image description and the channel name is announced politely. Static and flicker are skipped under reduced motion; the static never flashes faster than the frame rate of a short burst of noise and lasts under a second.

## Remix ideas
- A green-phosphor monochrome terminal monitor with a single dial.
- A pastel plastic kids' portable with a carry handle and sticker decals.
- A rain-streaked window-TV in a shop display with a price tag on top.
