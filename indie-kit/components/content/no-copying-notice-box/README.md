# No-copying notice box
A bold hazard-striped box stating no screenshots, no layout copying and no reposting, with a friendly exception.
## What it is
A rules notice for a personal site, in a thick double frame with a warning stripe.
## Seen on
[sword-of-moonlight.moe](https://sword-of-moonlight.moe/): an explicit notice against screenshots and layout copying. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-no-copying-notice-box` the frame
- `__title` the heading
- `__list`, `__item` the rules
- `__mark` and `__mark--ok` the X and O markers
- `__foot` closing line
## Customise
| Token | Meaning |
|---|---|
| `--ik-font` | font |
| `--ik-bg` | box background |
| `--ik-text` | text colour |
| `--ik-border` | frame and title colour |
| `--ik-stripe-a` / `--ik-stripe-b` | hazard stripe colours |
| `--ik-no` / `--ik-yes` | forbidden and allowed mark colours |

Slots: title, list items, closing line.
## Behaviour
No script, no animation.
## Accessibility
Labelled section, real list, marks hidden from screen readers; meaning is in the words.
## Remix ideas
- A soft pastel stationery version with a ribbon.
- A terminal `LICENSE.txt` version.
- A museum-style plaque version.
