# Skinned compact player
A tiny desktop-style player in gunmetal and copper with an amber LCD, live equaliser bars, seek, volume and a roll-up button.

## What it is
The classic little window you would find on a 1999 desktop, in our own skin: a copper title bar, an amber LCD clock, 20 LED equaliser bars driven by the real audio analyser, a scrolling title, a seek slider and a row of bevelled buttons (prev, play, pause, stop, next, shuffle) with volume. The roll-up button hides everything but the title bar. Songs are short synthesised loops.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [midifreak.online](https://midifreak.online/) - A Webamp player started inline with about thirteen tracks and a custom skin file, sitting near the bottom of the page.
- [tofokyo.com](https://tofokyo.com/) - Webamp player with skins and songs, works on desktop and mobile; note says songs may take minutes to load.

## Anatomy
- `.ik-player-skinned-compact` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__titlebar` - `__logo`, `__app`, `__shade`
- `__body` - everything that rolls up
- `__screen` - `__clock` (`__ghost`, `__time`), `__eq` with `__bar` spans (added by the script), `__ticker` with `__title`, `__info`
- `__seek` - progress slider
- `__row` - `__btn` buttons (`__prev`, `__play`, `__pause`, `__stop`, `__next`), `__tog` `__shuf`, `__vol` with `__volume`
- modifiers `--on`, `--long`, `--shaded`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-lcd-font` | UI and LCD type |
| `--ik-metal`, `--ik-metal-light`, `--ik-metal-dark` | bevelled casing |
| `--ik-copper`, `--ik-copper-dark` | title bar and sliders |
| `--ik-lcd-bg`, `--ik-lcd`, `--ik-lcd-dim` | LCD background, lit and unlit segments |
| `--ik-hot` | top equaliser bars |

Slots: app name, info line, `data-ik-tracks`, `TUNES` names. The number of bars is the `length` in `script.js`.

To use a real file, drop the engine, connect an `Audio` element to an `AnalyserNode` and keep the `levels(n)` shape.

## Behaviour
Play creates the WebAudio context. The bars read the analyser every animation frame while playing (about four times a second under reduced motion) and fall to zero when paused. Stop pauses and returns to the start. Shuffle makes next pick a random song. Nothing is stored. Reduced motion stops the title scroll and the bar easing.

## Accessibility
Real buttons with names; shuffle has `aria-pressed`; roll-up has `aria-expanded`; sliders are native. The bars are decorative and hidden from screen readers. Amber on near-black passes contrast.

## Remix ideas
- A green phosphor skin with a CRT flicker-free glow.
- A pastel plastic skin with chunky rounded keys and heart bars.
- A wooden hi-fi skin with VU needles instead of bars.
