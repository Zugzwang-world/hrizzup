# Mobile-friendly bracket note
A bracketed one-line note saying the site works on phones but is a bit cooler on desktop.
## What it is
A small strip of text between big decorative brackets, placed under a site title.
## Seen on
[leviathren.neocities.org](https://leviathren.neocities.org/): a bracketed line about mobile friendliness. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-mobile-friendly-bracket-note` the strip
- `__bracket` the two decorative brackets
- `__text` the sentence
## Customise
| Token | Meaning |
|---|---|
| `--ik-font` | note font |
| `--ik-bg` | strip background |
| `--ik-text` | text colour |
| `--ik-bracket` | bracket and rule colour |
| `--ik-accent` | emphasis colour |
| `--ik-size` | text size |

Slot: the sentence inside `__text`.
## Behaviour
No script, no animation.
## Accessibility
Plain text; brackets are `aria-hidden`. Contrast is above 4.5:1.
## Remix ideas
- A pixel-font version with square brackets drawn as pixel art.
- A glowing terminal version: `[ best viewed in a dark room ]`.
- A paper-label version with tape corners.
