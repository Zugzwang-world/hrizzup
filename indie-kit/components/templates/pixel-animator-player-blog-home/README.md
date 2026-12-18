# Pixel animator player and blog home
A bright pixel-style homepage for an animator or artist, with a working little music player in the middle.

## What it is
A starter template: a starry welcome banner, an announcement line, a compact chiptune player with three skins, a text now-playing line, a newsletter box, a blog post, a short list of site changes and an invitation to buy banner space. Swap in your own name, songs and posts.

## Seen on
[tofokyo.com](https://tofokyo.com) - borrows its page order: welcome banner, announcement, music player, newsletter, blog post, update list, banner-ad invitation. This is an original rebuild; all names, text, art and music are invented.

## Anatomy
Sections in order, with the kit pattern each corresponds to:
- `__welcome` (stars, title, nav) - `decorated-unicode-headings`
- `__announce` - `changelog-update-log` (a single headline line)
- `__player` (skin button, LCD, controls, track list) - `player-skinned-compact`
- `__nowplaying` - `now-playing-card`
- `__newsletter` - `mailing-list-signup`
- `__blog` - `blog-post-list`
- `__updatebox` - `changelog-update-log`
- `__adslot` - `banner-ad-slot`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page panel colour |
| `--ik-surface` | boxes and cards |
| `--ik-text` | text and dark outlines |
| `--ik-accent` | highlights, active nav |
| `--ik-border` | chunky outlines and shadows |
| `--ik-sun`, `--ik-sky` | yellow and blue accents |
| `--ik-font-head`, `--ik-font-body` | fonts |

The three skins are `data-skin` values on `.ik-pixel-animator-player-blog-home__player` (`sunny`, `grape`, `mint`); each sets its own face, screen and ink colours. Songs live in the `TRACKS` array at the top of `script.js`: title, tempo, wave shape, lead notes and bass notes (MIDI numbers, 0 is a rest).

To use real audio, replace the scheduler in `start()`/`stop()` with an `<audio>` element's `play()` and `pause()` and keep the same buttons.

## Behaviour
The player makes its sound with WebAudio oscillators, created only after the first press of play. It has play/pause, previous/next, a track list, volume, an elapsed timer and level bars; the skin button cycles the three skins. The signup shows a thank-you only; nothing is stored or sent. Reduced motion keeps the level bars still and stops the star twinkle.

## Accessibility
Every control is a button or input with a name; the current track is marked with `aria-current`; the status line announces the thank-you; decorative stars are `aria-hidden`.

## Remix ideas
- A midnight skin set with neon track names and a moon where the sun is.
- Replace the blog post with a flipbook of your latest animation frames.
- Turn the banner-ad slot into a "link exchange" strip of friends' sites.
