# Simon says (colour memory)
A round plastic memory toy with four glowing pads: watch the growing pattern and repeat it.

## What it is
The console plays one light, then you copy it; each round adds one more. Reach the goal round (12 by default) for a win flourish. Strict mode ends the game on a mistake; otherwise the pattern replays. Sound is off until you switch it on.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-simon-says` - root, holds tokens and `data-ik-win`
- `__disc` and four `__pad` buttons (`--green`, `--red`, `--yellow`, `--blue`)
- `__hub` with `__brand`, `__count` (round display), `__knob` buttons (`__start`, `__strict`, `__sound`)
- `__panel` - the instruction card with `__status`, `__best` and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-green`, `--ik-red`, `--ik-yellow`, `--ik-blue` | pad colours at rest |
| `--ik-green-lit` and the other `-lit` tokens | pad colours when lit |
| `--ik-case`, `--ik-case-light` | plastic case and rim |
| `--ik-font`, `--ik-ink` | text |
| `--ik-size` | disc diameter |

Slots: brand name, panel copy, `data-ik-win` (rounds to win). Note frequencies are the `FREQ` array in `script.js`.

## Behaviour
Start builds a random sequence and plays it back, getting faster each round. Input is locked while it plays. The best streak is kept in `localStorage` as `ik:simon-says`. Pending timers are cleared on Reset and Restart. Sound uses a WebAudio square wave created only after you press the sound button. Reduced motion swaps the glow for a plain white ring.

## Accessibility
All controls are buttons with labels; keys 1 to 4 play the pads. Progress messages are in a polite live region. Lights never flash faster than about three times a second.

## Remix ideas
- Pastel kawaii version with star, heart, moon and cloud shapes on the pads.
- Glowing neon on black, each pad a different synth note.
- A haunted music box with candle flames lighting up instead of pads.
