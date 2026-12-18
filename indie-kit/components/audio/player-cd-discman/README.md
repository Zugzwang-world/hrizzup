# Portable CD player
A silver pocket CD player: spinning rainbow disc under a glass lid, LCD, round keys, volume and a HOLD lock.

## What it is
A top-down portable disc player with a periwinkle-and-silver body, a lid where a holographic disc spins while music plays, a green-grey LCD showing track number and time, and three rubber-ish keys. HOLD locks the keys exactly like the slider on the real thing. The music is a short synthesised loop.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-player-cd-discman` - root; `data-ik-tracks` picks tunes (0 to 7)
- `__top` - `__brand` and `__badge`
- `__lid` - `__disc` with `__hub`, plus `__glare`
- `__lcd` - `__mode`, `__track`, `__time`, `__name`
- `__keys` - `__prev`, `__play`, `__next` (each a `__key`)
- `__side` - `__vol` with `__volume`, and `__hold`
- `--on` (playing) and `--hold` modifiers

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-lcd-font` | body and LCD type |
| `--ik-body`, `--ik-body-dark` | casing metal |
| `--ik-accent` | brand tag, focus, volume |
| `--ik-accent-2` | play key |
| `--ik-lcd-bg`, `--ik-lcd-ink` | LCD colours |
| `--ik-spin` | seconds per disc turn |

Slots: brand and badge text, small print, `data-ik-tracks`, `TUNES` names.

To use a real file, drop the engine and call `paint()` from an audio element's events.

## Behaviour
Play creates the WebAudio context and starts the loop; the disc spins only while playing and the LCD time counts. HOLD disables play, prev and next. Volume maps to the master gain. Nothing is stored. With reduced motion the disc stays still.

## Accessibility
Real buttons; HOLD uses `aria-pressed` and truly disables the locked keys; labels change between Play and Pause; visible focus rings.

## Remix ideas
- A see-through jelly-blue casing with a neon LCD backlight.
- A car-stereo faceplate with orange digits and a detachable look.
- A black-and-gold "audiophile" edition with a bigger disc and tiny gold text.
