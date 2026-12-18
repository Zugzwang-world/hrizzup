# Webring stack with a null ring
Glossy stack of named webring rows with arrows, where one ring shows "null" and a retry button never quite fixes it.
## What it is
A webring block for a splash page: each ring is a pill with previous and next arrows. One
ring's widget has broken and shows `null`, kept on purpose as a joke, with a retry button.
## Seen on
- [slushienova.neocities.org](https://slushienova.neocities.org/): named webring entries, one rendering as null. Ours is an original rebuild of the idea, with our own code, art and text.
## Anatomy
- `.ik-webring-stack-null-glitch`: the card (root)
- `__title`: heading with star glyphs and a kaomoji
- `__list`, `__ring`, `__arrow`, `__name`: the ring rows
- `__ring--null`: the broken row (`data-ik-real` holds its real name); `__ring--loading` while retrying
- `__foot`, `__retry`, `__status`: the retry button and its status line
## Customise
| Token | What it sets |
|---|---|
| `--ik-surface` | card background |
| `--ik-text` | text |
| `--ik-accent` | title and arrows |
| `--ik-pill` | ring rows |
| `--ik-border` | borders |
| `--ik-null-bg` | broken row background |
| `--ik-null-text` | broken row text |
| `--ik-font` | main font |
| `--ik-mono` | null text font |
| `--ik-speed` | loading blink speed |

Slots: title, ring names, the broken ring's real name, status line.
## Behaviour
The retry button shows "loading..." for under a second, then puts back `null`; every third
try the real name peeks through for one second. Nothing is stored. Reduced motion removes the
loading blink.
## Accessibility
Arrows carry `aria-label`s naming their ring; the retry is a `<button>`; the status line is
an `aria-live="polite"` region. Visible focus rings on every control.
## Remix ideas
- A dark terminal list where every ring is a `ls` line and the null one is a broken symlink.
- Pastel candy-wrapper pills with heart arrows.
- A row of 88x31-style ring badges where the broken one is a static-noise tile.
