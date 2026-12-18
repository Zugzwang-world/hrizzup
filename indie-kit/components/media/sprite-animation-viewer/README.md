# Sprite animation viewer
A pixel-art sprite lab: a slime plays animations from a sprite sheet using CSS `steps()`, with frame stepping, speed control and a moving frame marker.

## What it is
A tiny editor-style panel. Gloop the slime walks, hops or naps. The big preview shows one frame at a time by sliding a whole sprite sheet behind a window in hard steps; the sheet itself is shown underneath with the current frame outlined.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [divergentrays.com](https://divergentrays.com/) - Animated diagram of an X-ray tube beam diverging.
- [doqmeat.neocities.org](https://doqmeat.neocities.org/) - Two cat gifs bracketing the message.
- [numbersstory.com](https://numbersstory.com/) - Animated GIFs of characters darting across.
- [tophatcats.neocities.org](https://tophatcats.neocities.org/) - Visual-kei gifs and pixel icons (mentioned).

## Anatomy
- `.ik-sprite-animation-viewer` - root with tokens, `data-ik-fps` and `data-ik-zoom`
- `__bar` - title strip; `__cell` - checkerboard preview window
- `__picker` (radios), `__speed` (range and readout), `__buttons` (back, play, forward)
- `__sheet` with `__marker` - the full sheet and the current-frame outline
- `__library` (hidden) - the sprite sheets as SVG; each has `data-anim` and `data-frames`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-panel`, `--ik-panel-light` | panel and bevel colours |
| `--ik-ink`, `--ik-accent` | text and highlight |
| `--ik-body`, `--ik-shade`, `--ik-hi`, `--ik-eye` | the sprite's palette |
| `--ik-zoom` | how many times the 16-pixel cell is enlarged |
| `--ik-fps` | starting speed |
| `--ik-width` | maximum width |

Slots: add a sheet by adding an `<svg data-anim data-frames>` (16-pixel frames side by side) and a radio with the same name. Replace the SVG with a `background-image` sheet if you have a real PNG.

## Behaviour
The script copies the chosen sheet into the preview and the strip, then CSS slides it with `steps(<frames>)` over `frames / fps` seconds. Pausing freezes on a chosen frame; the back and forward buttons step through frames while paused. Nothing is stored. With reduced motion it starts paused on frame one and only moves when stepped.

## Accessibility
All controls are native radios, a range, and buttons with labels; the readout is polite; the sprite window has a description and the duplicate sheets are hidden from assistive tech.

## Remix ideas
- A pea-green handheld-style LCD with a four-colour palette and chunky scanlines.
- A lo-fi pocket-pet egg shell around the preview with three hardware buttons.
- A sticker-sheet look with each frame printed in its own white-bordered square.
