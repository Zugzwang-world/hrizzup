# Pull-quote audio bar
A slim ruled audio bar with seek and time that sits above an essay, plus a big pull quote set off by double rules.

## What it is
A one-line player for a single track, in the style of a printed essay page. The tune is a short music-box loop made with WebAudio the moment you press play. If the browser cannot make sound, a plain message explains it and the text carries on.

## Seen on
[vinizinho.net](https://vinizinho.net/): an embedded audio track with a fallback message, next to a pull quote set off by rules. Ours is an original rebuild of the idea, with our own text, tune and code.

## Anatomy
- `.ik-pullquote-audio-bar` - root and tokens
- `__head`, `__kicker`, `__title` - masthead
- `__bar` - the player: `__play`, `__name`, `__scrub`, `__time`
- `__fallback` - message shown when audio is unavailable
- `__body` - two-column text; `__quote` the pull quote

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-accent` | play button and pull quote |
| `--ik-rule`, `--ik-track` | rules |
| `--ik-muted` | secondary text |
| `--ik-quote-size` | quote size |

Slots: headline, track name, paragraphs, the quote, the melody strings in script.js (note names with beats, like `E4:2`), and `data-ik-beat` for tempo.

## Behaviour
Nothing is created until the first click on play. The script schedules the notes, supports pause and seeking, and rewinds at the end. Nothing is stored. To use a real file, replace the engine with an `<audio>` element and drive the same buttons from its events.

## Accessibility
A real button with `aria-pressed` and a native range input, both labelled. The fallback message is visible text. Nothing moves.

## Remix ideas
- Dark newspaper masthead with a tiny waveform instead of the slider.
- A recipe-card layout where the bar plays a kitchen timer jingle.
- A letterpress look with ink-bleed text and a wax-seal play button.
