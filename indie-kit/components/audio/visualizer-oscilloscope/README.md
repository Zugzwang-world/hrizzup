# Oscilloscope visualizer
A benchtop scope with a glowing phosphor trace of a synthesized looping tune.

## What it is
A grey instrument case with a green-glass screen. Press POWER and a short original loop plays through WebAudio; an analyser node feeds a canvas that draws the live waveform, triggered on a rising zero crossing so it holds still. Switch waveform, stretch the time base, set the volume.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-visualizer-oscilloscope` - root, tokens and `data-ik-wave`
- `__bezel` - the case; `__brand` holds the model name and `__lamp`
- `__tube` - screen frame with `__screen` (canvas) and `__readout`
- `__panel` - controls: `__power`, `__wave` buttons, `__time` and `__volume` ranges

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | label and readout type |
| `--ik-case`, `--ik-case-dark`, `--ik-case-light` | case colour and bevel |
| `--ik-glass`, `--ik-grid` | screen and graticule |
| `--ik-trace`, `--ik-glow` | trace colour and glow |
| `--ik-label`, `--ik-lamp` | silk-screen text, power lamp |

Slots: model name, readout text, `data-ik-wave` (sine, square, sawtooth, triangle).

## Behaviour
The AudioContext is created on the first POWER press. A scheduler queues oscillator notes a little ahead. The canvas loop runs only while playing (and for a short tail), and stops when the tab is hidden. Nothing is stored. Under reduced motion the trace redraws at a quarter of the frame rate. To use a real file, create an audio element, route it with `createMediaElementSource` into the same analyser and drop the scheduler.

## Accessibility
Real buttons with `aria-pressed`, labelled sliders, a labelled canvas and a polite readout. No flashing; the lamp is steady.

## Remix ideas
- An amber vector-display look for a space-station page.
- A tiny pocket scope in a sidebar with only a trace and a power button.
- A pastel lab-notebook version with the trace drawn as marker ink.
