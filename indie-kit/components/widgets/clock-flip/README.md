# Flip clock
A 1970s bedside flip clock whose digit cards really fold over with a CSS 3D flap on every change.

## What it is
Hours, minutes and (optionally) smaller seconds on split cards. When a digit changes, the old top half folds down and the new bottom half drops into place.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-clock-flip` - root casing and tokens
- `__deck` - dark well holding the groups
- `__group` (`--sec` for seconds) - a pair of cards
- `__card` - one digit; `__half--top/--bottom` are the static halves, `__flap--top/--bottom` the moving ones
- `__label` - the printed model line
- `__sr` - hidden time text

## Customise
| Token | Controls |
|---|---|
| `--ik-body`, `--ik-body-dark` | casing |
| `--ik-card`, `--ik-card-edge` | cards |
| `--ik-digit` | digit colour |
| `--ik-flip-time` | flip duration |
| `--ik-font`, `--ik-card-w` | font and card size |

Slots: label text; `data-ik-seconds="false"` removes seconds.

## Behaviour
Once a second the script compares digits and flips only the ones that changed, using two keyframe animations in sequence. Stores nothing. With reduced motion the flaps never show and digits just swap.

## Accessibility
Cards are `aria-hidden`; a hidden element gives hours and minutes. Only one card flips per second at most per digit, far under 3 flashes a second.

## Remix ideas
- Airport departure-board letters flipping through a word.
- Pastel nursery clock with star-shaped dividers.
- Green terminal-gloom flap clock with chunky pixel digits.
