# Tiny transport strip
A slim bar for the top of a page: back, play and next buttons beside a green LCD with track title and time.

## What it is
The smallest useful music player: three chunky buttons and a readout. It plays short original tunes made with WebAudio, only after the visitor presses play.

## Seen on
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/): a player made of three image buttons beside a time display at the top. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-tiny-transport-strip` - root, the bar
- `__btn` (`--play` modifier) - bevelled buttons with inline SVG icons (`__i-play`, `__i-pause`)
- `__lcd` - display holding `__title` and `__time`

## Customise
| Token | Controls |
|---|---|
| `--ik-bar-bg` | bar colour |
| `--ik-btn-face`, `--ik-btn-light`, `--ik-btn-dark` | button bevel |
| `--ik-icon` | icon colour |
| `--ik-lcd-bg`, `--ik-lcd-ink` | display colours |
| `--ik-font` | display font |
| `--ik-btn-size` | button size |

Slots: the `TUNES` list in `script.js` (title, tempo, notes) and `LENGTH`.

## Behaviour
Play creates the audio context, then schedules notes a fraction of a second ahead. Back and next change tune (restarting if playing). The time counts up and wraps at `LENGTH`. To use a real file, replace the synth calls with an `<audio>` element and read `currentTime`. Reduced motion slows the timer updates and stops the pulse.

## Accessibility
Labelled buttons, `aria-pressed` on play, title announced politely, no autoplay.

## Remix ideas
- Pixel-art mushroom buttons and a pink LCD.
- A vertical version for a sidebar.
- Add a thin progress line under the display.
