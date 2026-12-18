# Jukebox selector
A chrome-and-neon diner jukebox: press a letter, then a number, and a tune plays.

## What it is
Twelve invented songs (A1 to C4) listed on paper slips. Press a letter key, then a number key to select; it costs one credit, and the COIN button adds more. Each tune is generated from its own seed, scale, tempo and waveform, so the twelve really do sound different.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-jukebox-selector` - root
- `__arch`, `__sign`, `__window` (with `__disc` and `__now`) - the lit top
- `__list` of `__slip` items - the song cards, `__slip--on` for the playing one
- `__keys` - `__lcd` (`__code`, `__credits`), `__key` buttons in two rows, `__coin`, `__stop`, `__vol` with `__slider`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-cabinet`, `--ik-cabinet-dark` | cabinet colour |
| `--ik-chrome`, `--ik-chrome-dark` | trim and keys |
| `--ik-neon`, `--ik-neon-2` | the two neon colours |
| `--ik-glass`, `--ik-ink` | window and light text |
| `--ik-spin` | record rotation time |

Slots: diner name, the `TRACKS` table and the `LETTERS` and `NUMBERS` lists in `script.js`.

## Behaviour
The AudioContext starts on the first selection. A scheduler queues notes ahead on the audio clock and loops the chosen melody until you pick again or press STOP. Credits are not stored (they reset on reload). Playback stops when the tab is hidden. Reduced motion stops the record spin and sign glow. To use real audio, give each track a `src` and call an audio element instead of `play()`.

## Accessibility
Real buttons, `aria-pressed` on the chosen letter, a polite status line, visible focus rings. The sign glow is a slow fade, never a flash.

## Remix ideas
- A pastel space-age lounge cabinet with planets for numbers.
- A one-row pocket version with only numbers for a sidebar.
- A haunted jukebox with cobwebs where every song is a creaky waltz.
