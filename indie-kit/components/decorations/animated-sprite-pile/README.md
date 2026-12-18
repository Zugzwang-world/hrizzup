# Animated sprite pile
A page where every bit of motion is a small looping pixel sprite: flag-waving castles, a swaying rose, a bobbing note and beating hearts.

## What it is
The "all the movement comes from little animated pictures" look, rebuilt without any image files. Each sprite is drawn in pixels by the script from a few lines of ASCII art and animated in stepped frames so it feels like a hand-made looping GIF.

## Seen on
- [sweetheartmemory.neocities.org](https://sweetheartmemory.neocities.org/home): all motion came from repeated animated images (castles, a rose stamp, a music icon, a sign-off flanked by images). Ours is an original rebuild of the idea, with our own sprites.

## Anatomy
- `.ik-animated-sprite-pile` - root, tokens
- `__row` - a wrapping row of sprites (`--skyline`, `--hearts`)
- `__sprite` - a slot that gets one drawn sprite; modifiers `--castle`, `--rose`, `--note`, `--heart`, `--mint`, `--sky`, `--small`
- `__art` and `__px--<letter>` - the generated SVG and its pixels
- `__stamp`, `__text`, `__title`, `__signoff`, `__freeze`

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-ink`, `--ik-edge` | card, text and frame |
| `--ik-stone`, `--ik-shade`, `--ik-roof`, `--ik-light` | castle colours (override per sprite with modifiers) |
| `--ik-petal` | rose and hearts |
| `--ik-px` | one sprite pixel |
| `--ik-beat` | heart beat time |

Slots: sprite names, `data-ik-delay` offsets (negative seconds), the text, the sign-off. Add new sprites to the `ART` object in script.js.

## Behaviour
The script turns each `data-ik-sprite` slot into an SVG and gives it its own animation offset so no two castles flap in step. The freeze button toggles a class that pauses everything. Nothing is stored.

## Accessibility
Sprites are `aria-hidden`; the real words are ordinary text. The freeze button uses `aria-pressed`. Reduced motion starts frozen and removes every animation.

## Remix ideas
- A haunted version: bat sprites, flickering windows and a purple sky.
- Swap the castles for tiny cottages with chimney smoke for a cosy village footer.
- A sci-fi version with blinking antennas and a rotating satellite sprite.
