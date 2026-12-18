# MIDI box controls
Chunky grey embed-style MIDI player boxes with a green LCD, bevelled play, pause and stop icon buttons and a download link.

## What it is
The little grey box from the days of "turn your speakers on": a title bar, the song name, a tiny LCD with state and time, three icon buttons and a link to download the file. The demo shows three of them on a page; starting one pauses the others.

## Seen on
- [displayman.neocities.org](https://displayman.neocities.org/): a MIDI player box with play, pause and stop icons and a download link. Ours is an original rebuild of the idea, with our own icons, copy and a synthesized chiptune.

## Anatomy
- `.ik-midi-box-controls` - root (one box), `data-i` picks its tune
- `__bar`, `__name`
- `__lcd` with `__state` and `__time`
- `__btns` and `__btn` (`--play`, `--pause`, `--stop`), each icon drawn in CSS
- `__dl` - the download link

## Customise
| Token | Controls |
|---|---|
| `--ik-face`, `--ik-hi`, `--ik-lo` | the bevelled grey |
| `--ik-bar-a`, `--ik-bar-b` | title bar gradient |
| `--ik-lcd-bg`, `--ik-lcd` | LCD |
| `--ik-ink`, `--ik-link`, `--ik-icon` | text, link, icons |
| `--ik-font` | font |
| `--ik-btn-h` | button height |

Slots: song names, file names, the `TUNES` array in `script.js`. For a real file, point the download link at it and swap the synth for an `<audio>` element.

## Behaviour
Play starts a WebAudio chiptune loop and the clock; pause holds the position; stop rewinds. Starting one box pauses any other. Nothing is stored; nothing animates.

## Accessibility
Real buttons named per song, a text status, a plain link, visible dotted focus, AA contrast.

## Remix ideas
- A brushed-metal hi-fi cassette deck with the same three buttons.
- Pastel kawaii box with heart icons.
- Add a tiny piano-roll strip that lights the current note.
