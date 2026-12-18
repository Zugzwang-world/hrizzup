# Y2K artist archive with eye-separated nav
A glossy lilac-and-pink home page for an artist's archive, with a gallery that really filters.

## What it is
A page for someone who draws: a big chrome title and tagline, a pill nav with little watching eyes between the links, a sliding striped divider, a best-viewed note, a mature-audience notice with a working gate, a filterable wall of pictures (all drawn in inline SVG) and two 88x31 buttons at the bottom.

## Seen on
[feelingmachine.moe](https://feelingmachine.moe) - borrows its structure and mood (tagline header, eye-separated nav, divider bars, notices, art gallery, footer buttons). An original rebuild with invented art and words.

## Anatomy
- `__header` - title and tagline
- `__nav` - links with `__eye` separators; `navbar-button-row`
- `__welcome` - intro paragraph
- `__divider` - sliding stripe bar, used twice; `divider-animated`
- `__notices` - best-viewed and mature boxes with the `__gate` button; `notice-warning-boxes`
- `__gallery` - `__filters`, the `__wall` of `__piece` buttons and the `__viewer`; `art-gallery-wall`
- `__footer` - 88x31 `__btn` buttons and the legal line; `buttons-88x31-set`

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and panel backgrounds |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | pink and cyan |
| `--ik-border` | lilac outlines |
| `--ik-heading-font`, `--ik-font` | fonts |
| `--ik-slide` | divider slide cycle (3s to 20s) |

Slots: site name and tagline, nav labels, notices, each piece (`data-kind`, `data-title`, `data-note` and its SVG), button text.

## Behaviour
Filter buttons hide or show pieces by `data-kind`. The afterdark pieces are blurred until the 18+ button is pressed; choosing a piece shows its title and note in the viewer. Nothing is stored. Reduced motion stops the sliding stripes and the eyes' glances.

## Accessibility
Toggle buttons use `aria-pressed`, every picture is a button with a text label, decorative eyes and dividers are hidden from readers, the viewer is a live region. The blur is a courtesy gate, not security.

## Remix ideas
- Pastel kawaii version with sticker borders and a heart between nav links.
- Dark goth sketchbook with ink-black panels and bone-white type.
- Photographer's wall: swap the SVGs for photos and the afterdark gate for a content-warning shelf.
