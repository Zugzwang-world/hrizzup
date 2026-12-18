# Dense thumbnail grid
A tightly packed wall of 80 uncaptioned thumbnails, each linking to a project folder.

## What it is
The portfolio-as-index approach: no captions, no cards, just a wall of tiny pictures that wraps to fill the width. A one-line status bar below names whichever picture you hover or tab to, like a browser status bar. The demo draws its pictures as small seeded SVG patterns (stripes, targets, suns, checks, waves, tiny monsters); a real site would put an `img` in each link.

## Seen on
[substack.net](https://substack.net/) shows a dense wrapping grid of about eighty uncaptioned thumbnails that each link to a separate work or project folder. This is an original rebuild of the idea, with our own generated art and names.

## Anatomy
- `.ik-dense-thumb-grid` - root and tokens; `data-ik-count` sets how many thumbs
- `__head`, `__title`, `__tools`, `__tool`, `__size` - heading, sort buttons and size slider
- `__grid` - the auto-filling grid
- `__thumb` - one link with its SVG picture (made by the script)
- `__status` - the hover/focus line

## Customise
| Token | Controls |
|---|---|
| `--ik-size` | minimum tile size (40px to 110px; the slider sets it) |
| `--ik-gap` | gap between tiles (0 to 6px) |
| `--ik-bg`, `--ik-line` | panel and borders |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent` | active button, outline and status highlight |
| `--ik-font` | interface font |

Slots: the heading, the count, the name lists, and the art generator (replace `art()` or the link contents with `img` tags).

## Behaviour
The script generates the thumbnails with a fixed seed so the wall is the same every visit, then sorts them by year, by colour or randomly. The slider resizes tiles and remembers the size under `ik:dense-thumb-grid`. Hover or focus shows the project path and year. With reduced motion the zoom is replaced by a thicker outline.

## Accessibility
Each link has an `aria-label` with the project name and year, so the missing captions are not missing for screen readers. Focus order follows the visible order. Links are `href="#"` in the demo.

## Remix ideas
- A museum of icons: 16px sprites on a cream grid, names in a tooltip.
- A film-contact-sheet look with sprocket borders and frame numbers.
- A music library of record sleeves where hover plays a 5-second clip.
