# Game notes shelf
A games section on a wooden shelf: preview shot, big logo and a small dev-notes link for each game.

## What it is
A dev's portfolio section reduced to its essentials. Each game gets a tilted preview image, a chunky logo with a hard shadow, one line of description and a small "dev notes" link that opens a short note under it.

## Seen on
- [daliwali.neocities.org](https://daliwali.neocities.org/): a games section where each entry shows a preview image, a logo and a small notes link. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-game-notes-shelf` - root, tokens
- `__head`, `__title`, `__nav`, `__navlink` - top bar
- `__shelf`, `__game` - the shelf and each entry (`--dash`, `--tide`)
- `__preview`, `__shot` - linked preview art (inline SVG)
- `__logo`, `__tag` - logo and one-liner
- `__notes`, `__drawer` - the notes button and its note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-logo-font` | fonts |
| `--ik-bg`, `--ik-surface`, `--ik-text` | colours |
| `--ik-accent`, `--ik-accent-2`, `--ik-border` | highlights and frames |
| `--ik-tilt` | preview tilt |

Slots: logo text, tagline, note text, preview SVG, game link targets. Add a third game by copying an `article`; the shelf wraps.

## Behaviour
Clicking "dev notes" toggles that game's note and flips the arrow. Nothing is stored. Reduced motion removes tilt transitions and the note pop.

## Accessibility
Buttons carry `aria-expanded`/`aria-controls`; hidden notes use `hidden`. Focus outlines are teal and thick. One column under 480px.

## Remix ideas
- A cosy bookshop-shelf look with book spines instead of previews.
- A Game-Boy-green monochrome palette with 8-bit fonts.
- Turn previews into flip cards that reveal screenshots on hover.
