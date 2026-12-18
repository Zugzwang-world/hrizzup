# Playable piano keys
A two-octave parlour piano you can play with the mouse, a finger or the computer keyboard.

## What it is
Fifteen white and ten black keys in a wooden case with a red felt strip. Press and slide across keys to glissando, or use the home-row keys (A to ') for the notes and the row above for sharps. Three synthesized voices (piano, organ, bell), an octave shift and a short demo tune.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [kelprot.neocities.org](https://kelprot.neocities.org/home.html) - Embedded playable piano.

## Anatomy
- `.ik-piano-keys-playable` - root
- `__top` (`__name`, `__note`) - title and note readout
- `__felt` - the felt strip
- `__keys` - holds `__white` and `__black` buttons (`--down` modifier when pressed)
- `__panel` - `__voice` buttons, `__oct` buttons with `__octnum`, `__demo`, `__vol` with `__slider`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-wood`, `--ik-wood-light`, `--ik-brass` | case and trim |
| `--ik-ivory`, `--ik-ivory-edge` | white keys |
| `--ik-ebony` | black keys |
| `--ik-felt` | felt strip |
| `--ik-press` | pressed key colour |

Slots: instrument name, caption, `KEYMAP` and `DEMO` in `script.js`. To use recorded notes, replace `on()` and `off()` with sample playback.

## Behaviour
The AudioContext starts on the first press. Each note is its own voice with an envelope; releasing the key fades it out. Pointer capture lets you drag across keys, and several fingers play chords. Losing window focus releases all notes. Nothing is stored. The key press offset is removed under reduced motion.

## Accessibility
Keys are buttons with note names; white keys are tabbable and respond to Enter and Space; the playing note is announced politely; focus rings are strong. Sound only starts from a user action.

## Remix ideas
- A toy xylophone with rainbow bars and mallets.
- A glowing neon synth with the keys as light strips.
- A one-octave pocket keyboard for a sidebar with only the white keys.
