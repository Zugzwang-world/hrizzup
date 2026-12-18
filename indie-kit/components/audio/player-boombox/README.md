# Boombox player
A chunky stereo with two speakers that really pulse to the bass, an LED meter, spinning cassette spools and piano keys.

## What it is
A 1980s street-corner boombox: silver carry handle, two big speaker grilles, a cassette door with turning spools, a ten-segment LED meter and four keys. The speaker cones swell with the bass of the actual audio signal, the small tweeters with the highs. The tunes are short synthesised loops, so there are no audio files.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-player-boombox` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__handle` - carry handle
- `__speaker--left`, `__speaker--right` - each with `__tweeter` and `__cone`
- `__center` - `__top` (`__sticker`, `__lcd`), `__door` (`__window` with two `__spool`, `__title`), `__meter` with `__led` segments, `__keys` (`__prev`, `__play`, `__pause`, `__next`), `__vol` with `__volume`
- `__tag` - small print
- `--on` modifier while playing

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | sticker/headline and LCD/body type |
| `--ik-body` | casing |
| `--ik-silver`, `--ik-silver-dark` | metal parts and bevels |
| `--ik-hot` | hot LEDs and volume |
| `--ik-neon` | sticker, cool LEDs, pressed play |
| `--ik-cone` | speaker cone |

Slots: sticker text, small print, `data-ik-tracks`, `TUNES` names. The script sets `--ik-bass` and `--ik-treble` (0 to 1) on the root, so any element can pulse with them.

To use a real file, drop the engine and route the audio element through an analyser with the same `levels(n)` helper.

## Behaviour
Play creates the WebAudio context. While playing, each animation frame reads the analyser to drive the LEDs and the speaker pulse. Pause freezes everything. Nothing is stored. With reduced motion the spools and pulsing stop, and the LED meter refreshes about four times a second.

## Accessibility
Real buttons, `aria-pressed` on play, native volume slider, visible neon focus rings. Speakers, meter and spools are decorative and hidden from screen readers. No flashing above three changes a second beyond the music-driven meter, which is smoothed.

## Remix ideas
- A pink-and-teal pastel "ghetto blaster" with star stickers.
- A wooden 1970s radio-cassette with a dial and a fabric grille.
- A dark neon cyberpunk speaker stack with glowing rings instead of cones.
