# Loading clock with text playlist
A bare-bones player: a green screen that says loading and 00:00, transport buttons, volume and a plain artist - track text list.

## What it is
The humble indie player: it shows "loading..." and a 00:00 clock until you press play, then the clock counts and the status names the track. Tracks are plain text lines you click.

## Seen on
[philia995.neocities.org](https://philia995.neocities.org/): an audio widget showing loading and 00:00 with a text playlist of artist and track. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-loading-clock-text-playlist` - root and tokens
- `__screen` with `__status`, `__clock` (`__now`, `__total`)
- `__controls`: `__btn`, `__play`, `__vol`
- `__list` - the text playlist, one button per track

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-screen-bg`, `--ik-screen-ink` | screen colours |
| `--ik-ink`, `--ik-panel` | text and panel |
| `--ik-hi`, `--ik-lo` | bevel edges |
| `--ik-accent` | focus ring and slider |

Slots: list lines (keep them in step with the `TRACKS` array in `script.js`, which holds each invented tune).

## Behaviour
Audio is synthesized with WebAudio only after the first press of play or a track. Tracks loop in four passes, then move on. Play, pause, previous, next, volume and clicking a title all work. Pauses when the tab is hidden. To use a real file, replace the scheduler with an `<audio>` element: set its `src` per track, call `play()` and `pause()`, and drive the clock from its `timeupdate` and `duration`.

## Accessibility
Real buttons and a labelled range; status in a polite live region; visible focus; no flashing; reduced motion stops the loading dots.

## Remix ideas
- A zine-paper version with typewriter text and a stamped clock.
- Amber-phosphor terminal skin.
- A shelf of tape labels as the playlist.
