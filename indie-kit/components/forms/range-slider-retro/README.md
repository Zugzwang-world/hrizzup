# Retro sliders
Hi-fi mixer range sliders with an LED-segment groove, a metal fader cap and a glowing numeric readout.

## What it is
A native range input restyled like the faders on a 1980s mixing desk. The track is a row of LED segments that light up to the thumb; a small green-screen readout shows the value.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-range-slider-retro` - root row; tokens live here
- `__label` - channel name
- `__input` - the real range input, styled via `::-webkit-slider-*` and `::-moz-range-*`
- `__out` - an `<output>` showing the value
- colourways `--amber`, `--pink`, `--blue`

## Customise
| Token | Controls |
|---|---|
| `--ik-led`, `--ik-led-dim` | lit and unlit groove |
| `--ik-groove` | gaps between segments |
| `--ik-cap`, `--ik-cap-edge` | fader cap |
| `--ik-readout-bg`, `--ik-readout` | readout box |
| `--ik-ink` | label colour |
| `--ik-font`, `--ik-size` | type and scale |

Slots: the range attributes, labels, and `data-ik-unit` (text after the number).

## Behaviour
The script computes the thumb's position as a percentage, writes it to `--ik-fill` on the root (this drives the lit part of the groove) and updates the readout on every input. Nothing is stored.

## Accessibility
Native range semantics; the label points to the input with `for`; the value is real text in an `<output>`; focus is a white outline. No animation.

## Remix ideas
- Pastel candy sliders with a heart-shaped thumb.
- Thin wooden dowel slider for a craft-shop site.
- Green phosphor oscilloscope style with a dotted groove.
