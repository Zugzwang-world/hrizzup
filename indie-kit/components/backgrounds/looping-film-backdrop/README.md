# Looping film backdrop
A full-page looping moving backdrop with fallback text.
## What it is
A canvas drawn loop (stars, sea, a passing ferry) that fills the section behind a readable card. No video file is needed.
## Seen on
[herotrap.neocities.org](https://herotrap.neocities.org/): a full-page looping video with fallback text. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-looping-film-backdrop__film` the canvas, with `__fallback` text inside
- `__card`, `__title`, `__toggle` the content and pause button
## Customise
| Token | Meaning |
|---|---|
| `--ik-sky-top` / `--ik-sky-bottom` | still-image fallback colours |
| `--ik-card-bg` / `--ik-card-text` | card colours |
| `--ik-accent` | title and border |

Slots: card text, `data-ik-speed`. To use a real video, replace the canvas with a `<video autoplay muted loop playsinline>` holding the same fallback text.
## Behaviour
Draws a 12 second seamless loop with requestAnimationFrame; pauses on hidden tabs and via the button; starts paused with reduced motion.
## Accessibility
Decorative canvas; pause control is a real button.
## Remix ideas
- Rainy window city loop.
- Slow falling-petal garden.
- Static-filled CRT channel.
