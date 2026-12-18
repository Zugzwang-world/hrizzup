# Blinkie rows (150x20)
A wall of tiny two-frame 150x20 signs in stacked rows, with an emoticon ticker underneath.

## What it is
Forty blinkies built from HTML and CSS rather than GIFs: each swaps between two colour frames (usually an inversion) and has one of twelve palettes and five background textures. Long phrases scroll across their sign like a ticker. Below the wall a strip of plain-text emoticons rolls past.

## Seen on
[combatbaby.neocities.org](https://combatbaby.neocities.org/): dozens of animated blinkies in stacked rows, with an emoticon strip. Ours is an original rebuild of the idea, with our own slogans and no image files.

## Anatomy
- `.ik-blinkie-rows-150x20` - root: one list item per blinkie, with a palette (`--p1` to `--p12`) and a texture (`--solid`, `--stripe`, `--dots`, `--check`, `--scan`), plus `--marquee` for long text
- `__b` - the sign face (a labelled image); `__text` - its lettering
- `__grid`, `__wall` - the demo's rows and frame; `__emoticons`, `__track` - the ticker

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | size of every blinkie |
| `--ik-blink-time` | length of one blink cycle |
| `--ik-marquee-time` | scroll time for long text |
| `--ik-font` | lettering |
| `--ik-pattern` | overlay colour of the textures |

Palettes set `--a-bg`, `--a-fg`, `--b-bg` and `--b-fg` (frame A and frame B). Slots: the text of each blinkie and its `aria-label`.

## Behaviour
CSS only. Frames swap with a stepped animation at 0.9 seconds per cycle, so a sign changes colour about twice a second; neighbours start at different phases so the wall ripples. With reduced motion every sign holds frame A, scrolling text sits still and the ticker stops.

## Accessibility
Each blinkie is `role="img"` with its text as the label. The ticker is decorative and hidden. Contrast is at least 4.5 to 1 in both frames.

## Remix ideas
- A pastel "kawaii" wall with pixel hearts at each end of every sign.
- Terminal version: green-on-black signs that type their text out.
- A "make your own blinkie" form that writes the class names for you.
