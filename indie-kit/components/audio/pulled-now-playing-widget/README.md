# Pulled now-playing widget
A "pulled from my music service" card with album art, a ticking timer, a refresh icon and a short synth sketch of each track.

## What it is
The little sidebar box that shows what you are listening to right now. In a real site the track comes from a music service; here the refresh button cycles through five invented tracks, each with its own drawn cover, so the widget behaves like the real thing without any network.

## Seen on
[howsoonisnow.org](https://howsoonisnow.org/): a now-playing widget pulled from a streaming service, with a refresh icon, album art and a timer. Ours is an original rebuild of the idea, with our own covers, names and code.

## Anatomy
- `.ik-pulled-now-playing-widget` - root and tokens; `is-pulling` while refreshing
- `__head`, `__src`, `__stamp`, `__refresh` - header strip with the refresh icon
- `__art` - CSS cover (`data-art` picks the design)
- `__info`: `__state`, `__title`, `__artist`, `__album`, `__timer` (`__elapsed`, `__rail`, `__fill`, `__total`), `__preview`
- `__recent`, `__list` - earlier tracks

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-bg`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-accent`, `--ik-accent-ink` | header, progress bar |
| `--ik-line` | borders and hard shadow |
| `--ik-art-a`, `--ik-art-b` | cover colours (the script sets them per track) |

Slots: the TRACKS list in script.js (title, artist, album, length in seconds, `art` style, two colours, root note, tempo).

## Behaviour
The timer counts up every second and stops at the track length with a hint to refresh. Refresh spins the icon for 0.8 seconds, then shows the next track and moves the previous one into the earlier list. "Hear a sketch" plays a looping little tune made from the track's seed. To use a real feed, replace `pull()` with a call to your own endpoint.

## Accessibility
Buttons are labelled and focusable. The sketch stops when the tab is hidden. Reduced motion replaces the spinner with a dimmed icon.

## Remix ideas
- A glossy 2000s media-player skin with a chrome frame and a bouncing visualizer.
- A paper receipt printout of the current track with a barcode.
- A CRT green-phosphor terminal readout with blinking cursor timer.
