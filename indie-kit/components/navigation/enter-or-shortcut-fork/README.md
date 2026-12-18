# Enter-or-shortcut fork
A splash-page choice between a big ENTER button for the full tour and a small shortcut link straight to the point.
## What it is
A two-way entrance: the long, charming route versus the quick one.
## Seen on
[bondiaries.neocities.org](https://bondiaries.neocities.org/): a loud ENTER against a cheeky shortcut. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-enter-or-shortcut-fork` the card
- `__title`, `__kicker`
- `__paths` wrapper; `__path--full` and `__path--quick` the two links
- `__big`, `__hint`, `__or`, `__foot`
## Customise
| Token | Meaning |
|---|---|
| `--ik-font` | font |
| `--ik-bg` | card background |
| `--ik-text` | text colour |
| `--ik-main` / `--ik-main-text` | ENTER button colours |
| `--ik-quiet` | shortcut button colour |
| `--ik-line` | borders and shadow |

Slots: labels, hints, link targets, footer joke.
## Behaviour
No script. The paths wrap into one column on narrow screens.
## Accessibility
Real links in a labelled nav, `aria-current` on the active path, strong focus outline.
## Remix ideas
- A pixel doorway with a big door and a small cat flap.
- A spooky version: "step inside" versus "skip the haunting".
- A glossy y2k pair of pills.
