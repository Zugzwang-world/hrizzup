# Spinning logo coin
Thick 3D coins with embossed emblems that spin, with buttons to pause and flip.

## What it is
The classic "logo that turns on its edge" as a proper coin: a milled edge built from stacked discs, an embossed face and back, and a gloss gradient. Three metals show the idea scales to a set.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spinning-logo-coin` - root, tokens, `data-ik-spin` and `data-ik-side`
- `__slot` (`--silver`, `--bronze`) - a coin plus caption, setting its metal colours
- `__stage` - sets size, perspective and `--ik-turn` (seconds per turn)
- `__spin` - the endless turn; `__turn` - the flip
- `__edge` - nine thin discs forming the thickness; `__face--front` and `__face--back` hold SVG art
- `__btn` - spin and flip buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-gold-hi`, `--ik-gold`, `--ik-gold-lo` | gold metal |
| `--ik-silver*`, `--ik-bronze*` | other metals |
| `--ik-size` | coin diameter |
| `--ik-felt` | tray |
| `--ik-ink` | title colour |

Slots: the SVG text and emblem on each face, captions, `--ik-turn`.

## Behaviour
The spin button toggles `data-ik-spin`, pausing the CSS animation. Flip toggles `data-ik-side` and the coins roll over with a small bounce. Nothing is stored. With reduced motion the coins start parked at a slight angle and flip without animation.

## Accessibility
Decorative art is `aria-hidden`; real buttons with focus outlines and a pressed state. Slow rotation, no flashing.

## Remix ideas
- A single big coin as the site logo in a header.
- Arcade token with a hole, in brass.
- A chocolate coin in foil with a bite out of it.
