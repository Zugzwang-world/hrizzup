# Past layouts archive
A nav entry that opens a museum of the site's earlier designs: pick a version and see the same page wearing its old look.

## What it is
Old designs are part of a personal site's story. Here an "old layouts" nav entry opens an index of five versions. Choosing one re-skins a sample page (same words, different era) and shows a short note about how it was made.

## Seen on
[avenue.neocities.org](https://avenue.neocities.org/): a navigation entry and version pages preserving earlier site designs. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-past-layouts-archive` - root
- `__nav` with `__brand` - the site's nav; the current entry has `aria-current="page"`
- `__index`: `__title`, `__list` of version links (`data-v`), `__note`, `__step` buttons
- `__stage`: `__cap` and `__mini`, the sample page (`__mhead`, `__mnav`, `__mmain`, `__mside`), carrying one `__mini--vN` modifier

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-panel` | archive colours |
| `--ik-ink`, `--ik-line` | text and rules |
| `--ik-accent` | accent and focus |
| `--ik-nav`, `--ik-nav-text` | nav bar |
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-flip-time` | preview swap time |

Each version is one modifier block that sets the `--ik-m-*` tokens (background, surface, text, accent, border, fonts) plus a few signature rules. Add a version with one list item, a CSS block and an entry in `VERSIONS`.

## Behaviour
Clicking a version (or older/newer) swaps the modifier class on the sample page and updates the caption and note. Nothing is stored. Reduced motion removes the fade-in.

## Accessibility
Real links and buttons, `aria-current` on the chosen version, disabled arrows at the ends, readable contrast in every version.

## Remix ideas
- A drawer of photographed CRT screenshots instead of live skins.
- A vertical timeline with year markers and changelog entries.
- Side-by-side "then and now" slider between two versions.
