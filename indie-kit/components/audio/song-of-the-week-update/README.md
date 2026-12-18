# Song of the week update
An updates list where one dated entry is a playable song of the week, with a spinning disc, volume and past weeks to pick from.

## What it is
A notebook-style "updates" column: ordinary site news with taped-on date labels, and in the middle one entry that is a tiny music player. It names the song, who made it and why you love it, and plays an original synthesised loop. Chips under it switch to earlier weeks.

## Seen on
- [sabrin.party](https://sabrin.party/): an updates section that included a "song of the week" entry. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-song-of-the-week-update` - root
- `__h`, `__list`, `__entry`, `__date`, `__text` - the updates list
- `__entry--song` and `__song` - the song entry
- `__disc`, `__meta`, `__title`, `__by`, `__why` - the disc and track details
- `__controls`, `__play`, `__progress`, `__vol` - transport
- `__past`, `__chip` - past weeks

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-paper`, `--ik-ink` | card and text |
| `--ik-accent`, `--ik-accent-soft` | button, heading, song card |
| `--ik-tape`, `--ik-line` | date labels and dividers |
| `--ik-spin-time` | disc speed |

Slots: the `TRACKS` list at the top of `script.js` holds title, artist, note, tempo, wave type and two note lists. To use a real file, replace the WebAudio code with an `<audio>` element and call `play()` / `pause()` from the same button, keeping the chips to change its `src`.

## Behaviour
Nothing sounds until Play is pressed. The script then schedules the lead and bass notes with oscillators and gain envelopes and queues the next loop just ahead of time. Pause suspends the audio, picking a week restarts with that tune, volume changes live, and a hidden tab pauses. Nothing is stored. With reduced motion the disc stays still.

## Accessibility
Native buttons and a labelled range input, visible focus outlines, `aria-pressed` on Play and the chips. Sound is opt-in and stops when you leave the tab.

## Remix ideas
- A tape-deck version with a cassette whose reels turn while playing.
- A glossy 2000s music-blog version with a "new!" burst on the latest song.
- A pixel jukebox where each past week is a coin-slot button.
