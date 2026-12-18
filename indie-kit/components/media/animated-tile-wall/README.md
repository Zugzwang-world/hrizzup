# Animated tile wall
A grid of fifteen tiny looping animations, each one a button that starts and stops it, in the style of an old free-animations page.

## What it is
A hand-made "gif collection": pinwheel, bouncing ball, heartbeat, equaliser, typing dots, orbit, radar, campfire, wave, clock, mail, star, loader, rain and a blinking eye. All are pure CSS, no image files. Click any tile to freeze it (its bevel pops in), stop or start everything at once, or switch on slow-mo.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/) - Around 150 small mixed-size thumbnails and gifs packed in a flowing wall under the intro, acting as the visual body of the page.
- [ghostingpen.net](https://ghostingpen.net/) - One gif repeated about forty times as a footer strip.
- [unexplainedsightingsofcowboys.neocities.org](https://unexplainedsightingsofcowboys.neocities.org/) - Strip and gallery of small character images and gifs, many unlabelled.

## Anatomy
- `.ik-animated-tile-wall` - root with tokens
- `__head` (`__title`, `__sub`) - construction-stripe banner
- `__grid` > `__tile` (button, `aria-pressed` = playing) > `__art` (the picture, with a `--spin`, `--bounce`... modifier) and `__name`
- `__foot` with `__all`, `__slow` and `__counter`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-board`, `--ik-light`, `--ik-dark` | bevel colours |
| `--ik-ink` | text |
| `--ik-title` | banner title colour |
| `--ik-tile-bg` | tile picture background |
| `--ik-hot`, `--ik-cool`, `--ik-lime` | accent colours used in tiles |
| `--ik-k` | time multiplier (1 normal, 3 slow-mo) |
| `--ik-art` | size of each picture |
| `--ik-width` | maximum width |

Slots: add or remove tiles; each animation is a modifier class on `__art` with its own keyframes.

## Behaviour
Each tile's `aria-pressed` says whether it plays; CSS pauses the animations of tiles that are not pressed. "Stop all" toggles them together, slow-mo changes `--ik-k`. Nothing is stored. With reduced motion every tile starts paused and the visitor can start any of them; slow-mo is the default speed.

## Accessibility
Real buttons with `aria-pressed`; every tile has visible text. No flashing: every loop is a smooth move, nothing blinks faster than the eye tile's one blink every few seconds.

## Remix ideas
- A glossy app-icon wall in rounded squares with glass highlights.
- A pastel kawaii sticker sheet where each loop is a smiling face.
- A black-and-white terminal wall of ASCII spinners.
