# Dense blinkie wall
A packed grid of 24 animated 150x20 banners, flashing, holographic, scrolling, glitching or raining, each linking to an interest, with a calm-mode switch.

## What it is
The interest wall: dozens of tiny banners packed together like stickers on a laptop lid. Each has its own effect (inverting flash, sliding rainbow, scrolling marquee, twinkling stars, glitch jitter, glowing pulse, falling rain) and links to a page about that interest.

## Seen on
[fairygore.neocities.org](https://fairygore.neocities.org/): A dense grid of small animated banners, many flashing or holographic, each linking to an interest. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-blinkie-wall-dense` - root; `--calm` stops motion
- `__head`, `__title`, `__calm` - heading and the calm toggle
- `__grid`, `__cell` - the packed grid
- `__b` with `--flash`, `--holo`, `--scroll`, `--stars`, `--glitch`, `--pulse`, `--rain` and colours `--pink`, `--night`, `--tea`, `--lime`, `--rain` - one 150x20 banner
- `__t`, `__t--run` - its text
- `__status` - live message

## Customise
| Token | Controls |
|---|---|
| `--ik-u` | size of one banner pixel (150x20 grid) |
| `--ik-ink` | text |
| `--ik-panel` | wall background |
| `--ik-edge` | neon frame |
| `--ik-focus` | focus ring |
| `--ik-pink` | pink banner base |
| `--ik-night` | night banner base |
| `--ik-tea` | tea banner base |
| `--ik-lime` | lime banner base |
| `--ik-rain` | rain banner base |
| `--ik-flash-time` | flash cycle length |
| `--ik-font` | banner font |

Slots: title, banner text and data-ik-topic, banner effect class (flash, holo, scroll, stars, glitch, pulse, rain), colour class.

## Behaviour
All animation is CSS. The calm toggle adds a modifier that stops every banner; it starts on when the system asks for reduced motion. Clicking a banner (a demo `#` link) only writes a message in the status line. The flash cycle is 1.2 seconds, under 1 flash a second.

## Accessibility
Every banner has a text label; the calm switch is a real toggle with `aria-pressed`; reduced motion starts calm; flashing is one slow inversion cycle per 1.2 seconds on a small banner.

## Remix ideas
- A monochrome wall of ten black-and-white blinkies for a minimal site.
- A holiday wall with snow and lights effects, all pastel.
- A fan-club wall of a single colour with only the text changing.
