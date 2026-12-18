# Canvas bar visualizer
An arcade-cabinet spectrum analyser: segmented LED bars drawn on a canvas from the live WebAudio signal.

## What it is
A 32-bar spectrum display in a neon arcade cabinet. Each bar is a stack of green, yellow and pink LED segments that rises and falls with the real frequencies of the synthesised music, with white peak caps that drift down slowly. Three modes (bars, mirror, peaks), track buttons, volume, and a scanline-and-vignette glass over the screen.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-visualizer-bars-canvas` - root; `data-ik-tracks` picks tunes (0 to 7), `data-ik-bars` sets the bar count (8 to 64, default 32)
- `__marquee` - the lit sign
- `__bezel` - `__canvas` (the drawing), `__scan` (glass overlay), `__hud` (`__track`, `__time`)
- `__title` - the current song
- `__panel` - `__play`, `__prev`, `__next`, `__mode`, `__vol` with `__volume`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | sign and body type |
| `--ik-cabinet` | cabinet colour |
| `--ik-screen` | canvas background |
| `--ik-bar-low`, `--ik-bar-mid`, `--ik-bar-high` | LED colours from bottom to top |
| `--ik-ghost` | unlit LED segments |
| `--ik-peak` | peak cap colour |
| `--ik-marquee-a`, `--ik-marquee-b` | sign gradient |

The canvas reads the three bar colours, the ghost and the peak colour from the CSS each frame, so changing the tokens (even live) restyles the drawing. Slots: marquee text, `data-ik-bars`, `TUNES` names.

To visualise a real file, create an `AudioContext`, connect a `MediaElementSource` to an `AnalyserNode` and feed `getByteFrequencyData` into the same `level` array.

## Behaviour
Play creates the WebAudio context and an analyser. While playing, every animation frame reads the spectrum, raises the bars at once and lets them fall; after pause a short loop lets them drop to rest, then stops. The canvas follows its CSS size and the device pixel ratio (capped at 2). Nothing is stored. With reduced motion the display updates about four times a second, bars drop instantly on pause, and the sign stops blinking.

## Accessibility
The canvas is decorative and hidden from screen readers; the song title is a polite live region and the time is plain text. Buttons are real buttons with `aria-pressed` on play and visible focus rings. The sign blinks slower than once a second and stops under reduced motion.

## Remix ideas
- A pastel version with rounded candy bars and a sparkle at each peak.
- A single-colour green phosphor oscilloscope look with thin lines instead of segments.
- A circular spectrum around a logo, using the same `level` array.
