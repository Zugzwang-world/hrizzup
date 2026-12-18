# MIDI control strip
A tiny old-style media player window with transport buttons, a seek bar and a time LCD.

## What it is
A grey bevelled window in the manner of 1990s desktop players: previous, play, pause, stop and next buttons, a mute button, a volume slider, a seek slider, a green LCD clock and a scrolling file name. Five invented "MIDI" tunes are synthesized live, and seeking really jumps through them.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fig-leaf.neocities.org](https://fig-leaf.neocities.org/) - Play/pause image button beside an embedded mp3.

## Anatomy
- `.ik-midi-control-strip` - root window
- `__titlebar`, `__wintitle`, `__wincontrols`, `__menu` - window chrome
- `__display` - `__lcd` (`__time`, `__ticker`, `__title`) and `__eq` with `__bar` spans
- `__seek` - position slider
- `__strip` - `__btn` buttons (`data-act`), `__mute`, `__vol`
- `__status` - `__state` and `__count`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | window and LCD type |
| `--ik-face`, `--ik-light`, `--ik-dark` | the bevelled grey |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-lcd-bg`, `--ik-lcd-ink` | the LCD |
| `--ik-eq` | level bars |

Slots: window title, menu words, and the `TRACKS` table in `script.js`. To use a real file, set an audio element's `src` per track and map seek, time and volume to its properties.

## Behaviour
Position is measured on the audio clock, so pause and seek keep their place; a track that ends moves on to the next. The AudioContext starts on the first press of play. Playback pauses when the tab is hidden. Nothing is stored. Under reduced motion the title stops scrolling and the display refreshes more slowly.

## Accessibility
All controls are real buttons or ranges with spoken names; mute is `aria-pressed`; the decorative title ticker and level bars are hidden from readers; focus rings are strong.

## Remix ideas
- A brushed-metal strip with glowing blue buttons for a 2000s page.
- A one-line mini bar with only play, a title and a volume dot.
- A pixel-art tape-deck strip with chunky LCD letters.
