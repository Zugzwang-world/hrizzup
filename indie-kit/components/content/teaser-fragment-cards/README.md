# Teaser fragment cards
Three ruled index cards, each with a title and a one-line poetic caption that teases a page.
## What it is
A row of slightly tilted paper cards, each a link to a section.
## Seen on
[detondev.neocities.org](https://detondev.neocities.org/): three titled fragments with poetic one-liners. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-teaser-fragment-cards` the list
- `__card` each card (`--one`, `--two`, `--three` set the tilt)
- `__link`, `__no`, `__title`, `__caption`
## Customise
| Token | Meaning |
|---|---|
| `--ik-font` | font |
| `--ik-card-bg` | paper colour |
| `--ik-ink` | text colour |
| `--ik-accent` | top edge and number |
| `--ik-line` | ruled lines |
| `--ik-hover` | hover paper |

Slots: number, title, caption, link.
## Behaviour
No script, no animation.
## Accessibility
One link per card; visible focus outline; contrast above 4.5:1.
## Remix ideas
- Polaroid-style cards with a drawn picture area.
- Dark gothic cards with gold edges.
- A pixel menu where each card is a game save slot.
