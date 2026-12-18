# Vinyl turntable player
A walnut turntable with a spinning record, a tonearm that drops and creeps inward, speed switch and volume.

## What it is
A top-down record player: a grooved black record with a printed label spins on a chrome platter, and the tonearm swings out over the record when you press start, then slowly moves toward the middle as the song goes on. The 33/45 switch changes how fast it spins; the arrows change the record. Music is a short synthesised loop with no audio files.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cloverbell.neocities.org](https://cloverbell.neocities.org/) - Record player image above a table with 00:00 timer.

## Anatomy
- `.ik-player-vinyl-turntable` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__plinth` - the dark deck plate (a size container)
- `__platter` > `__record` > `__label`, plus `__spindle`
- `__arm` with `__weight`, `__bar`, `__head`; `__base` is its pivot
- `__led` - power light
- `__panel` - `__start`, `__speed`, `__prev`, `__next`, `__plate` (`__title`, `__artist`), `__vol` with `__volume`
- `--on` (playing) and `--fast` (45) modifiers

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-wood`, `--ik-wood-light` | cabinet and its trim |
| `--ik-chrome`, `--ik-chrome-dark` | platter, arm and buttons |
| `--ik-vinyl` | record colour |
| `--ik-label-a`, `--ik-label-b` | record label colours |
| `--ik-accent` | cartridge, pressed buttons, volume |
| `--ik-spin` | seconds per turn |

Slots: the label lines (taken from the artist), nameplate, track list, `TUNES` names.

To use a real file, drop the engine and drive `paint()` from an audio element's `currentTime`.

## Behaviour
Start creates the WebAudio context and plays the loop; the record turns, the arm angle follows the song position, and the LED lights. Stop pauses all three. Speed only changes the spin. Nothing is stored. With reduced motion the record does not turn and the arm jumps instead of swinging.

## Accessibility
Real buttons; `aria-pressed` on start and speed; the now-playing plate is a polite live region; visible focus rings; decorative parts are hidden.

## Remix ideas
- A pastel kawaii record player with a heart-shaped label and star sparkles.
- A black-and-red gothic turntable with a skull label.
- A DJ deck with a pitch slider and a second platter.
