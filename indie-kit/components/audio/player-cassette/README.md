# Cassette player
A cassette in a little deck with spinning reels, a tape counter and piano-key buttons.

## What it is
A smoke-grey tape shell with a handwritten label, a window where two reels turn and the tape slowly moves from one reel to the other as the song plays. Below it sits a deck with a mechanical counter, four chunky keys and a volume slider. Sound is a short synthesised loop, so there are no audio files.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-player-cassette` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__tape` - the shell, with `__screw`, `__notch`
- `__label` - `__side`, `__title`, `__artist`, `__stripe`
- `__window` - `__reel--left`, `__reel--right`, each with a `__hub`, and `__strip`
- `__deck` - `__counter`, keys `__rew`, `__play`, `__stop`, `__ff`, and `__vol` with `__volume`
- `--playing` modifier is set while sound runs

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | deck type and handwriting |
| `--ik-shell`, `--ik-shell-dark` | cassette plastic |
| `--ik-label` | label paper |
| `--ik-stripe` | label stripe and volume accent |
| `--ik-ink` | label ink and key legends |
| `--ik-deck` | deck body |
| `--ik-key` | key colour |
| `--ik-tape` | tape colour |
| `--ik-spin` | reel rotation time |

Slots: the four title and artist lines (set from `TUNES`), the footer joke, the side letter.

To use a real file, remove the engine and keep `paint()`: feed it `audio.currentTime / audio.duration`.

## Behaviour
Play creates the WebAudio context and starts the loop; the stop key pauses; prev and next change song; the tape pack sizes and counter follow the playback position. Nothing is stored. With reduced motion the reels do not turn, but the tape sizes and counter still update.

## Accessibility
Real buttons, `aria-pressed` on play, visible focus ring, native volume slider. The reels are decorative and hidden from screen readers.

## Remix ideas
- A clear-shell tape in neon pink with a barcode sticker.
- A reel-to-reel recorder with big silver reels and VU needles.
- A tape stuck in a dashboard slot with a green LED clock.
