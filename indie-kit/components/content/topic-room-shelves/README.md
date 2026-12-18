# Topic room shelves
A wooden bookcase of six cubbies, one per topic page (wardrobe, coordinates, spotlights, stationery, database, minidisc gallery) that opens a peek drawer.

## What it is
A homepage for a person with many small collections. Each topic is a cubby with a drawn miniature and a label tag; opening one fills the drawer underneath with its count, a short blurb and a link to the full page.

## Seen on
[soapbubbleseal.net](https://soapbubbleseal.net/): topic pages for wardrobe, coordinates, spotlights, stationery, a database and a minidisc gallery. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-topic-room-shelves` - root and tokens
- `__head`, `__title`, `__sub` - heading
- `__case` - the bookcase grid; `__cubby` buttons with `__art` (inline SVG) and `__name`
- `__drawer` - detail area, filled by the script with `__d-title`, `__d-count`, `__d-text`, `__d-go`
- `__hint` - idle message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | fonts |
| `--ik-wood`, `--ik-wood-dark` | bookcase wood |
| `--ik-back` | cubby interior |
| `--ik-ink`, `--ik-pink` | light text and accent |
| `--ik-card`, `--ik-card-ink` | labels and drawer |
| `--ik-cubby-h` | cubby height |

Slots: add a cubby by copying an `li`, drawing an 80x60 SVG and setting `data-ik-count` and `data-ik-blurb`.

## Behaviour
Pressing a cubby marks it pressed and builds the drawer from its data attributes; pressing it again closes the drawer. Set `data-ik-open="n"` on the root to open the n-th cubby on load (the demo opens the sixth); leave it off to start on the "tap a cubby" hint. The drawer is built with text nodes only. Nothing is stored. Reduced motion removes the hover bob.

## Accessibility
Buttons with `aria-pressed`, polite live drawer, visible focus rings, contrast above 4.5:1 on labels and the drawer.

## Remix ideas
- Pastel pegboard of hooks instead of cubbies.
- Library card catalogue drawers that slide out.
- Dark glass display cabinet with spotlights on each topic.
