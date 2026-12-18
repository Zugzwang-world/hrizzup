# Soundboard buttons
A grid of chunky arcade pads that each play a different synthesized blip.

## What it is
Twelve pads: hop, coin, zap, boom, ding, heal, oops, level up, wobble, bloop, sparkle and swoosh. Every sound is built on the spot from oscillators, filtered noise and gain envelopes. Click, tap, or press the letter printed on the pad.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fauux.neocities.org](https://fauux.neocities.org/) - Footer links to raw sound files.
- [horrorgifs.neocities.org](https://horrorgifs.neocities.org/) - Scary sounds wav offered as plain download link.
- [tabf5.com](https://tabf5.com/museum) - Clicking a device image plays a sound sample.

## Anatomy
- `.ik-soundboard-buttons` - root
- `__head`, `__title`, `__sub` - the sign
- `__grid` - holds the `__pad` buttons the script builds, each with `__key`, `__glyph`, `__name`
- `__foot` - `__lcd` readout, `__vol` with `__slider`, and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | label and readout type |
| `--ik-panel`, `--ik-panel-edge`, `--ik-panel-light` | console and bevel |
| `--ik-pad-a` to `--ik-pad-d` | the four pad colours |
| `--ik-ink` | text colour |
| `--ik-lcd-bg`, `--ik-lcd-ink` | readout |

Slots: title and subtitle text; the `SOUNDS` table in `script.js` (key, glyph, name, recipe function). To use real clips, replace a recipe with `new Audio(src).play()`.

## Behaviour
The AudioContext is made on the first press. Keys work anywhere on the page except while typing in a field. PANIC closes the context to cut every sound. Nothing is stored. Reduced motion skips the pad press effect.

## Accessibility
Real buttons with spoken names and shortcut keys, visible focus rings, a polite readout and a labelled volume slider. Nothing flashes.

## Remix ideas
- A pastel kawaii version with animal faces on the pads.
- A haunted-house board with creaks, drips and a doorbell.
- A tiny four-pad version for a fan page, one pad per band member's catchphrase.
