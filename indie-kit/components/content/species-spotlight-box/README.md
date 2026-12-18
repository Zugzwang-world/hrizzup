# Species spotlight box
A bordered field-guide box featuring one butterfly species with a flapping drawing, facts and a note, and a button for the next species.

## What it is
A "meet a creature" card for nature, collecting or fan sites. One species at a time sits on a plate, with its common and Latin name, three quick facts and a personal note. The species are invented.

## Seen on
- [cloverstar.neocities.org](https://cloverstar.neocities.org/): a bordered info box featuring one butterfly species with an image. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-species-spotlight-box` - root
- `__kicker`, `__plate` with `__fly` (SVG: `__wings`, `__wing`, `__wing--r`)
- `__name`, `__latin`, `__facts` (`dl`), `__note`
- `__btn` - next species

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-border`, `--ik-accent`, `--ik-plate` | box colours |
| `--ik-wing-up`, `--ik-wing-lo`, `--ik-wing-edge`, `--ik-spot` | butterfly colours |
| `--ik-font` | font |
| `--ik-flap-time` | flap cycle |

Slots: the `SPECIES` array in `script.js` (name, Latin name, facts, note, four colours).

## Behaviour
The button cycles species and rewrites the text and the four wing tokens on the root. Nothing is stored. Reduced motion stops the flapping.

## Accessibility
Native button; the picture's label updates with each species; facts are a description list.

## Remix ideas
- Moth version with a night-sky plate and glowing dust.
- Pressed-specimen look: pinned under glass with a handwritten tag.
- Pixel sprite butterfly with a three-frame wing flap.
