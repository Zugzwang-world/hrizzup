# Click-a-square region map
A hand-drawn island chart split into a lettered grid; click any square to open its zoomed picture and note in a side page.

## What it is
An image-map for people who would rather cut a picture into squares than draw polygons. The chart is divided into 6 by 4 labelled squares laid over the artwork. Choosing one zooms a second view of exactly that part of the picture into a side page, with a name and a short note, so the whole map becomes a table of contents for the place.

## Seen on
[keymapsgb.neocities.org](https://keymapsgb.neocities.org/): a map divided into squares, each square clickable to open its own map. Ours is an original rebuild of the idea with an invented island and its own art.

## Anatomy
- `.ik-click-grid-region-map` - root, two columns (collapses to one)
- `__chart` - the picture, drawn once in `<g id="ik-cgrm-art">` and reused with `<use>`
- `__grid` and `__cell` - 24 overlay buttons, one per square, each with `data-ik-col`, `data-ik-row`, `data-ik-title`, `data-ik-note`
- `__page` - detail: `__ref`, `__zoom` (the same art cropped by `viewBox`), `__name`, `__note`, `__prev` and `__next`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-line` | paper, text and frames |
| `--ik-grid` | grid line colour |
| `--ik-hover`, `--ik-select` | hover and selected colours |
| `--ik-page` | detail page colour |

Slots: the SVG artwork (any 600 by 400 drawing), each square's title and note, the heading and tip. Change the grid size by editing the `grid-template` counts in the CSS and adding or removing buttons; the script reads the counts from the buttons. To link squares to real pages, make the page's name a link built from another `data-ik-*` value.

## Behaviour
Click a square, use Previous and Next, or move with arrow keys. The script marks the square, updates the text and sets the zoom view's `viewBox` to that square. Nothing is stored. The selected square pulses softly; reduced motion makes it still.

## Accessibility
Each square is a real button labelled like "C2, Mount Pennywhistle" with `aria-pressed`. The chart has a text alternative; the zoom copy is hidden from screen readers; the page is a polite live region. Arrow keys move through the grid, Tab still reaches every square.

## Remix ideas
- Cut a photo of a city into a grid of neighbourhood pages for a travel diary.
- Make the squares cards of a giant board game with a square for each rule.
- Use a pixel-art dungeon floor plan where each square opens a room's journal entry.
