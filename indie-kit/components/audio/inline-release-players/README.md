# Inline release players
Field-note entries that each carry their own pill-shaped player right under the text, so there is no global player and nothing autoplays.

## What it is
The opposite of a pop-out jukebox: every entry has its own small pill-shaped player (play, time, progress, mute) sitting right under the words it belongs to. Press play on one and any other stops.

## Seen on
- [14-4ml.net](https://14-4ml.net/music): plain audio elements inline with each release instead of one global player; nothing autoplays. Ours is an original rebuild of the idea, drawn as dark field-note cards.

## Anatomy
- `.ik-inline-release-players` - root and tokens
- `__head`, `__site`, `__lede` - heading
- `__entry`, `__title` (with `__code`), `__text` - one entry
- `__pill` - the player: `__play`, `__time`, `__track` (with a fill `<i>`), `__mute`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-dim`, `--ik-rule` | card colours |
| `--ik-amber` | accent and progress |
| `--ik-pill`, `--ik-pill-ink`, `--ik-track` | player pill |
| `--ik-font`, `--ik-serif` | fonts |

Slots: entries, and the `TUNES` array in `script.js` (matched by each pill's `data-i`). To use real recordings, replace the synth with an `<audio>` element per pill.

## Behaviour
Play loops a short synthesized recording through WebAudio; starting one pauses the previous. Progress and time update about five times a second (once a second with reduced motion), only while playing. Mute sets the volume to zero. Nothing is stored; nothing animates.

## Accessibility
Real buttons with names, progress bars with values, visible focus, AA contrast, no autoplay.

## Remix ideas
- Native-looking light grey bars on a plain white page.
- Cassette-label headers with a tiny VU needle in each pill.
- A stacked "playlist" that auto-continues to the next entry.
