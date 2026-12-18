# Frameset style
A fixed navigation pane beside an independently scrolling content pane with a draggable divider.

## What it is
Old sites used HTML frames so the menu never scrolled away. This rebuilds the feeling with a full-height grid: the nav pane stays put, the content pane scrolls on its own, links swap pages inside it, and the divider can be dragged. Below 600px the nav becomes a strip on top.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-frameset-style` - root, full height of its container
- `__nav` with `__logo`, `__links`, `__note` - the fixed pane
- `__split` - the divider (`role="separator"`)
- `__pane` with `__bar` (fake address) and `__scroll` (the scrolling area)
- `__page` - one per page, shown by `data-ik-page`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-sans` | content and nav fonts |
| `--ik-nav-width` | nav pane width (set by the divider) |
| `--ik-nav-bg`, `--ik-nav-ink` | nav colours |
| `--ik-pane-bg`, `--ik-ink` | content colours |
| `--ik-accent`, `--ik-border` | accent and frame colours |

Slots: logo, links (`data-ik-open="name"`), pages (`data-ik-page="name"`), `data-ik-split` for the starting width. The component needs a parent with a height (the demo uses 100vh).

## Behaviour
Clicking a nav link shows the matching page, updates the fake address and scrolls back to the top. Dragging or arrow-keying the divider sets the nav width, remembered in `localStorage` under `ik:frameset-style`. No animation.

## Accessibility
The divider is focusable (arrow keys resize it); the scrolling area is a focusable labelled region; `aria-current` marks the open page; focus rings are visible.

## Remix ideas
- A dark "file explorer" with folder icons in the nav pane.
- A horizontal frameset with the menu as a bottom dock.
- Add a third frame as a chat sidebar, like old messenger-style sites.
