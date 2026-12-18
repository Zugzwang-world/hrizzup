# Site awards shelf
A wooden cabinet of drawn trophies and rosettes; lift one to read who gave it and why.

## What it is
Indie sites love to show off the prizes they have won. This is a two-shelf cabinet with six inline-SVG awards. Selecting one lifts it and engraves its details on a plaque underneath.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [lazer-bunny.neocities.org](https://lazer-bunny.neocities.org/toybox) - Rows of award badges.

## Anatomy
- `.ik-awards-shelf` - root with tokens
- `__title`, `__sub` - heading and intro
- `__cabinet` - the wooden frame, holding `__row` (a shelf of awards) and `__plank` (the board under each row)
- `__award` - a button carrying `data-title`, `data-by`, `data-year`, `data-note`; holds `__art` (SVG) and `__tag`
- `__plaque` with `__plaque-title` and `__plaque-text` - the engraving area

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-wood`, `--ik-wood-dark` | frame and planks |
| `--ik-back` | cabinet back panel |
| `--ik-gold`, `--ik-gold-dark` | metal parts of the prizes |
| `--ik-ribbon`, `--ik-ribbon-dark` | ribbon and heart colours |
| `--ik-ink` | text on dark surfaces |
| `--ik-plaque` | plaque background |
| `--ik-lift-time` | lift speed |

Slots: the data attributes and the tag under each award; swap the SVG for any drawing.

## Behaviour
Clicking an award sets `aria-pressed`, lifts it and writes its details to the plaque; clicking it again puts it back. Only one is lifted at a time. Nothing is stored. Reduced motion removes the lift transition.

## Accessibility
Awards are buttons with `aria-pressed`, the SVGs are `aria-hidden` and the plaque is a polite live region so the details are announced.

## Remix ideas
- A glass-fronted display case in a gothic museum style.
- A pixel-art bookshelf of 88x31 award badges.
- A pastel bulletin board with pinned paper rosettes.
