# Button wall: varied badge field
A dense wrapping field of badges in many sizes and styles, from tiny squares to big blocks, with a button that shakes the pile.

## What it is
Unlike a tidy grid, this is a pile: 88x31 buttons mixed with thin 80x15 strips, 150x20 blinkie strips, small squares and a few big blocks, all flowing and wrapping together. Hover one and it wiggles; "shake the pile" reorders everything.

## Seen on
- [sweetheartmemory.neocities.org](https://sweetheartmemory.neocities.org/home): the densest part of the page was a wrapping field of small badge buttons in varied sizes and styles. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-button-wall-varied-badge-field` - root with `data-ik-count`
- `__head`, `__title`, `__sub`
- `__field` - the flex-wrap pile; `__badge` with pattern modifiers `--bar`, `--stripes`, `--checker`, `--dots`, `--fade`, `--split`
- `__foot`, `__shuffle`, `__count`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-page`, `--ik-ink` | card and text |
| `--ik-edge` | frame and button |
| `--ik-gap` | gap between badges |

Slots: title, subtitle, `data-ik-count`, the `SHAPES`, palette and name lists in script.js. Per-badge size comes from `--ik-w`, `--ik-h`, `--ik-fs`.

## Behaviour
The script builds the badges once, then redraws them in a new random order when you press shake. Hover or focus wiggles a badge twice. Clicks on demo links are ignored. Nothing is stored.

## Accessibility
Each badge has an accessible name and a title. Focus ring is visible. The count is announced politely. Reduced motion disables the wiggle and the shake.

## Remix ideas
- A pastel sticker sheet where the pile sits on a lined notebook page.
- A dark mode with neon-bordered badges and a CRT scanline overlay.
- Group the badges by topic with little labelled drawers.
