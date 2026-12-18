# Karaoke lyrics scroller
Lyrics that scroll line by line, each word filling with colour as the tune plays.

## What it is
A blue karaoke screen showing four lines at once, the current one big and bright. A short original backing tune plays through WebAudio, and the word fill is driven by the same audio clock, so the highlight stays in time. Click or press Enter on any line to jump to it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-lyrics-karaoke-scroller` - root
- `__top` (`__badge`, `__song`) - heading
- `__screen` with `__lines` of `__line` items made of `__word` spans; `__line--now` and `__line--done` mark progress
- `__bar` - `__play`, `__restart`, `__meter` (`__meter-fill`), `__vol` (`__slider`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-screen`, `--ik-screen-2` | the screen gradient |
| `--ik-sung`, `--ik-unsung` | word colours before and after |
| `--ik-outline` | edge shadow behind words |
| `--ik-badge` | accent colour |
| `--ik-line-h` | height of a line (keep the number the script reads) |
| `--ik-ease` | scroll and fade time |

Slots: song title, artist, the `LINES` and `PHRASES` arrays and the `BPM` constant in `script.js`. For a real track, drive `paint()` from `audio.currentTime` and give each line a start time.

## Behaviour
Position is measured in beats from the audio clock, so pausing and resuming keep the place. A line fills its words evenly across its four beats. The loop restarts after the last line. Playback pauses when the tab is hidden. Nothing is stored. Under reduced motion the fill updates about six times a second and fades and scroll easing are removed.

## Accessibility
Lines are focusable with a spoken label and `aria-current` on the active one; Enter or Space jumps; real buttons and a labelled slider; high-contrast white and yellow on deep blue.

## Remix ideas
- A pink bubblegum screen with a bouncing ball above the current word.
- A green phosphor terminal version that types each line.
- A handwritten notebook page where words are inked in by a highlighter.
