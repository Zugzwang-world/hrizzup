# Radio tuner player
A tabletop tube radio with a sliding needle dial, hissing static between stations and five preset buttons.

## What it is
A 1950s bakelite radio: drag the red needle across the dial and music fades up out of static as you near a station, with a green magic-eye lamp that glows when you are tuned in. Each station plays its own short synthesised loop. Preset buttons jump to a station; the power knob starts the sound.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [gamera.neocities.org](https://gamera.neocities.org/) - Header radio bar with OFFLINE/LIVE indicator and play button.
- [kwsx.neocities.org](https://kwsx.neocities.org/) - Station branding with a screen thumbnail; player itself not visible.

## Anatomy
- `.ik-player-radio-tuner` - root; `data-ik-stations` is `tenths-of-MHz:tune-number:name`, comma separated
- `__crown` - `__eye` (lock lamp) and `__badge`
- `__dial` - `__scale`, `__marks`, the `__tune` range input (its thumb is the needle) and station labels `__stn` added by the script
- `__readout` - `__freq` and `__station`
- `__grille` - the cloth speaker
- `__knobs` - `__power`, `__vol` with `__volume`, `__presets` with `__pre` buttons
- `__now` - the now-playing line
- `--on` modifier

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-bakelite`, `--ik-bakelite-light` | cabinet |
| `--ik-cream` | dial and label colour |
| `--ik-ink` | dial markings |
| `--ik-brass` | trim, knobs |
| `--ik-needle` | tuning needle and station dots |
| `--ik-eye` | magic eye lamp |
| `--ik-cloth` | speaker cloth |

Slots: station frequencies, tunes and names in `data-ik-stations`; badge text; the hiss and now-playing lines.

To use real streams, replace each station's tune with an `Audio` element, and fade its `volume` the same way `update()` ducks the synth.

## Behaviour
Power creates the WebAudio context, starts the loop and a looping band-passed noise for static. Within six tenths of a megahertz of a station the song fades in as the static fades out; farther away only static plays. Moving the needle onto a station loads its tune. Volume is shared by music and static. Nothing is stored. There is no automatic motion, so reduced motion changes only the power knob's turn.

## Accessibility
The dial is a native range input with a spoken frequency; the readout is a polite live region; presets and power are real buttons with labels and `aria-pressed`. Visible focus outlines.

## Remix ideas
- A green-and-chrome 1960s transistor radio with a small round dial.
- A pocket pink kawaii radio with a star-shaped power knob.
- A short-wave spy set with morse-code stations and a flickering lamp.
