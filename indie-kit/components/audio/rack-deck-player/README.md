# Rack deck player
A pop-out page with three stacked bevelled windows: main deck with LCD and bars, a working three-band equalizer and a playlist.

## What it is
The dedicated "player page" a personal site links to from its music block: a chunky desktop-style deck that stays open in its own tab. Main window with an LCD clock, scrolling title and level bars; an equalizer; a playlist. All sound is synthesized with WebAudio when you press play.

## Seen on
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/): the home music block leads to a dedicated page hosting a skinned web player. Ours is an original rebuild of the idea, with our own art, tunes and code.

## Anatomy
- `.ik-rack-deck-player` - root and tokens, a grid of three windows
- `__win`, `__bar` - a window and its striped title bar (`--main`, `--eq`, `--list` variants)
- `__lcd`, `__time`, `__scope`, `__marquee`, `__tags` - the display
- `__progress`, `__vol`, `__buttons` - position, volume, transport
- `__eq` - three band sliders, a `__scale` of dB marks and a flat button
- `__list` - the playlist, one button per track, with a `__total` line under it

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | interface and LCD fonts |
| `--ik-case`, `--ik-case-light`, `--ik-case-dark` | window face and bevel |
| `--ik-bar-a`, `--ik-bar-b` | title bar stripes |
| `--ik-lcd`, `--ik-led`, `--ik-led-dim` | the display |
| `--ik-text` | text colour |
| `--ik-scroll-time` | marquee speed |

Slots: window titles, the `TRACKS` array at the top of `script.js` (title, length label, notes, tempo, waveform), total line, hint text.

## Behaviour
Play starts a WebAudio loop of the current track; the last note's loop moves on to the next track. Pause suspends, stop rewinds, prev/next switch (and keep playing if it was playing). EQ sliders drive low-shelf, peaking and high-shelf filters. The bars come from an analyser and are drawn only while playing. Nothing is stored. With reduced motion the title stops scrolling. To use real files, replace `createSynth` with an `<audio>` element and keep the same buttons.

## Accessibility
Real buttons, labelled sliders, progressbar role, visible focus, AA contrast. Sound is opt-in.

## Remix ideas
- A pastel "bubble gum" skin with rounded keys and a heart-shaped volume.
- Wood-grain hi-fi rack with amber LCD.
- Collapse to a one-window mini mode that hides the EQ and playlist.
