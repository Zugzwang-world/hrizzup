# Room map navigation
An illustrated attic room whose furniture is the site menu.

## What it is
A pixel-style SVG bedroom with six clickable pieces of furniture (window, desk, poster, record player, bookshelf, cat bed) acting as navigation. Selecting one fills a caption panel with a short blurb and a "Go there" link. A plain text list underneath repeats every destination.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bridget.party](https://bridget.party/roomfall) - Full-room illustration where drawer, piano, PC, boat, tablet, vent, door, clock, iPod and sticky note are links to site sections; hovering swaps in an…
- [mism4tchedsocks.neocities.org](https://mism4tchedsocks.neocities.org/) - Furniture items as links: desk for portfolio, fridge for collections, sofa for shrines, wardrobe for blogs, mirror for about, window for visual.
- [pseudepigraph.neocities.org](https://pseudepigraph.neocities.org/) - Building cross-section where library, gallery and about are icons placed on floors, with a cat between floors.
- [arkmsworld.neocities.org](https://arkmsworld.neocities.org/front_porch.html) - Inline links in the descriptive paragraph act as exits.

## Anatomy
- `.ik-room-map-navigation` - root and page shell
- `__head` with `__title`, `__hint`
- `__room` - aspect-ratio wrapper; `__art` is the inline SVG scene
- `__spots` / `__spot--*` - positioned hotspot items; each holds a `<button data-ik-room data-ik-name data-ik-text>` with a label `<span>`
- `__panel` with `__name`, `__text`, `__go` - the caption box
- `__plain` - plain-link fallback navigation

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-bg` | page colour |
| `--ik-ink` | text colour |
| `--ik-accent` | title and button colour |
| `--ik-panel`, `--ik-panel-edge` | caption box fill and border |
| `--ik-spot` | hotspot outline and label colour |
| `--ik-pulse` | speed of the idle hotspot glow |

Slots: each hotspot's `data-ik-name` and `data-ik-text`, the SVG art, hotspot positions (percentages in the `__spot--*` rules), the link list.

## Behaviour
Clicking or pressing a hotspot marks it current and writes its name and blurb into the panel. Hotspots glow gently when idle; reduced motion switches the glow off. Nothing is stored.

## Accessibility
Hotspots are real buttons with `aria-label`s, outlined on focus, and the panel is a polite live region. The SVG art is hidden from screen readers, and the plain link list gives a second route to every page. Labels hide on narrow screens, where the panel carries the name.

## Remix ideas
- A treehouse in autumn with leaves instead of furniture.
- A spaceship bridge where each console is a section.
- A cutaway dollhouse with several rooms and stairs.
