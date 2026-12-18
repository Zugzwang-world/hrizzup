# Webcam frame
A bevelled "live cam" window with a ticking timestamp, an online status light and a refresh countdown.

## What it is
The old hobbyist webcam page: a picture that "updates every 10 seconds", a camera name, an ONLINE light and a burned-in date and time. The demo has two painted cameras, a fish tank and a night porch with a prowling cat.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [displayman.neocities.org](https://displayman.neocities.org/) - Image links to webcam feeds.

## Anatomy
- `.ik-webcam-frame` - root, tokens and `data-ik-refresh` (seconds)
- `__head` with `__title` and `__status` (`__dot`, `__state`)
- `__view` - the picture box holding the scenes (`__scene--tank`, `__scene--porch`) with a resting `__snail` and a `__pebble` in the tank, and overlays: `__noise` (scanlines), `__sweep` (refresh line), `__stamp`, `__badge`, `__corner`
- `__foot` - buttons and the `__next` countdown
- `__note` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | text fonts |
| `--ik-frame-light`, `--ik-frame-mid`, `--ik-frame-dark` | bevel colours |
| `--ik-head-bg`, `--ik-head-text` | title bar |
| `--ik-ok`, `--ik-warn` | status light colours |
| `--ik-stamp` | timestamp colour |
| `--ik-ink` | text colour |
| `--ik-refresh-time` | sweep line duration |

Slots: camera names, the scenes (swap in a real `img` that you reload), the note, the refresh seconds.

## Behaviour
Every second the countdown ticks; at zero the status flips to UPDATING, a light sweep crosses the picture and the timestamp is refreshed. Refresh now does the same. Switch camera toggles scenes. The timer pauses while the tab is hidden. Nothing is stored. For a real cam, reload the image's `src` with a cache-busting query inside `refresh()`.

## Accessibility
Buttons are real and focusable; the switch uses `aria-pressed`; the countdown is a status region. The stamp is decorative (`aria-hidden`). With reduced motion the animations stop and the refresh is instant.

## Remix ideas
- Night-vision green monochrome with a crosshair for a wildlife cam.
- A pixel-art skyline cam with a day/night cycle driven by the real clock.
- A cosy kitchen window cam with a steaming kettle.
