# Video embed facade
A still poster with a play button that only loads the video player once you click it.

## What it is
A lightweight stand-in for a heavy video embed: a painted poster, title bar, length badge and play button. Clicking it swaps in a loading spinner and then a small player with pause and seek. The demo player is a looping CSS sunset scene, so no video file is needed.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [artwork.neocities.org](https://artwork.neocities.org/) - Looping autoplay YouTube video at top.
- [forestfolke.neocities.org](https://forestfolke.neocities.org/) - Featured Video section with a controls-hidden YouTube embed.
- [ourpleguy.neocities.org](https://ourpleguy.neocities.org/) - Privacy-enhanced YouTube embed under a welcome image.

## Anatomy
- `.ik-video-embed-facade` - root, holds tokens, `data-ik-title`, `data-ik-length`
- `__screen` - the 16:9 box
- `__facade` - the button holding `__poster` (inline SVG), `__bar`, `__play`, `__length`, `__note`
- `__loading` - spinner shown for a moment
- `__player` - `__movie` (the fake video) and `__controls` (`__toggle`, `__seek`, `__time`)
- `__caption` - status line below

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-frame`, `--ik-frame-edge` | screen background and border |
| `--ik-accent`, `--ik-accent-text` | play button colour and its glyph |
| `--ik-bar-bg` | translucent bars over the picture |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-ratio` | aspect ratio |
| `--ik-load-time` | spinner speed |

Slots: the poster SVG, the title, the length (`data-ik-length`, as `m:ss`), the caption.

## Behaviour
Click the poster: it hides, a spinner shows about a second, then the player appears and starts. Pause/play and the seek slider work against a one-second timer that stops when paused or finished. Nothing is stored. To use a real embed, put your iframe creation where the script reveals the player. With reduced motion the loading delay is skipped and the scene stays still.

## Accessibility
The facade is a real button with a descriptive label and a visible focus ring. Focus moves to the pause button when the player loads. The fake movie is hidden from screen readers.

## Remix ideas
- A green phosphor CRT frame with scanlines over the poster.
- A VHS look: tape label as the title bar and a tracking-noise strip.
- A pastel kawaii player with a heart-shaped play button.
