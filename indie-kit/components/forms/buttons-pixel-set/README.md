# Pixel buttons
Blocky game-menu buttons with notched pixel corners, bevelled in flat colour and sinking one pixel block when pressed.

## What it is
An 8-bit menu button. The "border" is four box-shadows pushed out by one pixel block, which leaves the corners notched without any image. Inside, a light top-left and dark bottom-right edge give it height; pressing swaps them and moves the label down.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-buttons-pixel-set` - every button; tokens live here
- colourways `--go`, `--sky`, `--heart`, `--quit` (default is lavender)
- `:disabled` - muted purple
- demo-only: `.ik-demo__menu` is a grid of buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-face` | face colour |
| `--ik-hi`, `--ik-lo` | light and shaded edges |
| `--ik-border` | the outline |
| `--ik-text` | label colour |
| `--ik-font`, `--ik-size` | label type |
| `--ik-px` | one pixel block (try 2px for finer art, 6px for chunkier) |

Slots: the labels, plus unicode glyphs such as a heart or arrow.

## Behaviour
Pure CSS, no motion. Press swaps highlight and shade and drops the label by one block. Hover brightens a touch.

## Accessibility
Real `<button>`s, a 4px yellow focus outline offset outside the notched border, high-contrast dark labels, disabled state via the attribute.

## Remix ideas
- Monochrome green-screen handheld palette.
- Wooden sign buttons for a fantasy tavern menu.
- Tiny 2px-block version as form submit buttons on a sprite-art blog.
