# Site history footnote
A footer colophon that traces a site from its first page in 1998 to the layout it has had since 2004, drawn as digging layers.
## What it is
A "how this site got here" note that lives in the footer. The history is a little cross-section of earth: the current layout on top, the frames era beneath it, the very first page below that, then bedrock. Press a layer and a taped-on field note explains that era. The note also works out how many years the site has existed.
## Seen on
A footer note tracing a site from a 1998 free-host page to its current layout since 2004, as seen on [sygnus.org](https://sygnus.org/). This is an original rebuild of the idea with invented history, a digging metaphor and our own code.
## Anatomy
- `.ik-site-history-footnote` - the footer; `data-ik-since` is the first year
- `__kicker` - heading line
- `__dig`, `__layers`, `__layer` (`--now`, `--b`, `--c`, `--rock`), `__pick`, `__yr`, `__what` - the strata and their buttons
- `__find`, `__find-title`, `__find-text`, `__age` - the field note
- `__small` - copyright line
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-serif` | label and note fonts |
| `--ik-ink` | text and outlines |
| `--ik-kraft`, `--ik-kraft-dark` | footer paper |
| `--ik-layer-a`, `--ik-layer-b`, `--ik-layer-c` | the three layers |
| `--ik-rock` | bedrock |
| `--ik-flag` | selected marker and tape |

Slots: the era texts are the `LAYERS` array in `script.js`; layer labels are in the HTML; `data-ik-since` for the age.
## Behaviour
Picking a layer updates the note (a short dust-settling fade), and the age is computed from `data-ik-since`. Nothing is stored. With reduced motion the note simply swaps.
## Accessibility
Layers are real buttons with a pressed state; the note is a polite live region; the bedrock row is decorative.
## Remix ideas
- Tree rings: a circular cross-section where each ring is a redesign.
- A bookshelf of old editions, each spine a former layout.
- A terminal `git log` styled footer where each commit is an era.
