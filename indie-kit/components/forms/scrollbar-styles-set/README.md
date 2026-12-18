# Styled scrollbars
Five scroll panes with hand-styled scrollbars: chunky grey, neon hairline, candy pill, pixel bricks and ink on paper.

## What it is
Pure CSS scrollbar skins. Each card holds a scrolling pane; variants only change tokens and a few thumb and track rules. Chromium and Safari use the `::-webkit-scrollbar` parts; other browsers fall back to `scrollbar-color`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scrollbar-styles-set` - card; variants `--neon`, `--candy`, `--pixel`, `--paper` (default is chunky grey)
- `__head` - title bar
- `__pane` - the scrolling box, where the scrollbar rules live (`::-webkit-scrollbar`, `-track`, `-thumb`, `-button`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink` | card and text |
| `--ik-head-bg`, `--ik-head-ink` | heading bar |
| `--ik-pane-bg` | pane background |
| `--ik-track`, `--ik-thumb`, `--ik-thumb-edge` | scrollbar colours |
| `--ik-bar-w` | scrollbar width |
| `--ik-pane-h` | pane height |

Slots: heading and pane content.

## Behaviour
No script. The pane keeps its native scrolling, wheel, touch and keyboard. The fallback rule applies only where `::-webkit-scrollbar` is unsupported (a modern `scrollbar-color` declaration would otherwise disable the webkit parts).

## Accessibility
Panes have `tabindex="0"`, a role and a label so the keyboard can scroll them. Scrollbars are never hidden. Thumbs sit at strong contrast against tracks.

## Remix ideas
- A rainbow thumb that changes hue along the page.
- A bookmark-ribbon scrollbar for a long poem page.
- Chain-link scrollbar for a gothic dungeon page.
