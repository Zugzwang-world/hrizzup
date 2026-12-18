# Homepage year archive
A page that keeps every year's homepage alive, with a mini-browser preview of each.

## What it is
The author rebuilds the front page every year and refuses to delete the old ones. Each version is a tab with its file name (`index-2024.html`, ...); selecting one shows a small drawn preview of how that year looked and a link to open it.

## Seen on
- [daliwali.neocities.org](https://daliwali.neocities.org/): links to earlier homepage versions kept live per year. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-homepage-year-archive` - root card; `__head`, `__title`, `__sub`
- `__years`, `__tab` - the tablist, one button per year
- `__view`, `__chrome`, `__url` - the mini browser frame
- `__shot--2024` / `--2025` / `--2026` - the drawn previews: tiny working homepages built from `__m-title`, `__m-nav`, `__m-cards` (2026), `__m-split` with a blinking `__m-cursor` (2025) and the cut-paper `__m-cut` boxes (2024), each with a `__m-foot`
- `__note`, `__open` - description and the link

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-line`, `--ik-accent` | card, text, outlines, marker |
| `--ik-2024-bg`, `--ik-2025-bg`, `--ik-2025-fg`, `--ik-2026-bg`, `--ik-2026-fg` | the previews |
| `--ik-font` | font |
| `--ik-swap-time` | fade |

Slots: add a year by copying a tab and a `__shot`, then give it a line in the `NOTES` map in script.js.

## Behaviour
Clicking or arrowing between tabs shows that year's preview, updates the file name, and writes its note. Nothing is stored. The 2025 preview has a blinking terminal cursor. Reduced motion removes the fade and stops the cursor.

## Accessibility
Tablist with `aria-selected`, roving tabindex and arrow keys; decorative previews are `aria-hidden`; visible focus ring.

## Remix ideas
- Real thumbnails by swapping each shot for an inline SVG snapshot.
- A vertical timeline with ring-binder holes.
- Show a "what changed" bullet list instead of the preview.
