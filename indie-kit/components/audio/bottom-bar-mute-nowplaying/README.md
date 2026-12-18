# Bottom bar mute and now playing
A strip along the bottom of the page with a speaker button and a line that says "checking..." and then the song and artist.

## What it is
Background music done politely: it is off until you click the speaker. Click, and the line counts "checking..." for a moment, then names the song and artist while a looping chiptune plays. Click again to mute. The bar sits at the foot of a small game-blog page.

## Seen on
[dimden.neocities.org](https://dimden.neocities.org/): a mute control in the bottom bar and a music line that shows "checking" and then the song and artist. Ours is an original rebuild of the idea, with invented songs.

## Anatomy
- `.ik-bottom-bar-mute-nowplaying` - root (page and bar together)
- `__page`, `__title`, `__lead`, `__cards`, `__card`, `__art` - demo page
- `__bar` - the bottom strip
- `__mute` (`data-ik-mute`) - speaker toggle, SVG with `__waves` and `__slash`
- `__line` with `data-ik-text` - the music line
- `__home` - a link back to the top

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-page`, `--ik-ink`, `--ik-card` | demo page colours |
| `--ik-bar-bg`, `--ik-bar-text` | bar |
| `--ik-bar-accent` | speaker and song title |
| `--ik-bar-edge` | bar border and button |
| `--ik-wave-time` | speed of the speaker's wave pulse |

Slots: the `SONGS` list in `script.js` (title, artist, bpm, root, notes) and the bar's links.

## Behaviour
Unmuting shows the checking line for about a second, picks a song at random and starts a square-wave loop through WebAudio; muting fades it out. The on/off choice is remembered under `ik:bottom-bar-mute-nowplaying` (music still waits for a click, as browsers require). Audio pauses when the tab is hidden. Reduced motion stops the dot counting and the speaker pulse.

## Accessibility
The speaker is a real toggle button with `aria-pressed` and a label that says what it will do; the line is plain text. No flashing.

## Remix ideas
- A glossy 2000s task-bar with a tiny equaliser beside the song name.
- A paper-ticket strip where the song line prints out letter by letter.
- A top bar variant for a zine with the line scrolling as a ticker.
