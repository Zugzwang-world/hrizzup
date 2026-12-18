# Draggable stickers
Eight hand-drawn stickers on a laptop lid that you can drag anywhere, move with arrow keys, and find where you left them.

## What it is
A sticker board: each sticker is a real button holding a small inline SVG with a white die-cut outline. Drag one with a mouse, finger or pen; it lifts, straightens and casts a bigger shadow while you hold it. Where you drop it is remembered for the next visit, and "peel everything back" restores the starting layout.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) - Seven character images at the top that visitors can drag, with a hint line.

## Anatomy
- `.ik-draggable-stickers` - root; optional `data-ik-store` names the storage slot
- `__hint` - instructions note
- `__board` - the lid (positioning area, `overflow: hidden`)
- `__engrave` - decorative engraved word
- `__sticker` - one sticker button with `data-ik-id`, `data-ik-x`, `data-ik-y` (start position, percent of the board) and `data-ik-rot` (resting tilt, degrees); `--lifted` is added while it is held
- `__bar`, `__status`, `__reset` - status line and reset button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-lid`, `--ik-lid-dark` | lid colour and its inner edge |
| `--ik-bezel` | frame colour |
| `--ik-engrave` | engraved lettering colour |
| `--ik-ink` | text and outlines |
| `--ik-sticker-size` | size of every sticker |
| `--ik-outline` | die-cut sticker border colour |

Slots: sticker artwork (any inline SVG), `aria-label`s, the hint text and each sticker's start position and tilt.

## Behaviour
Pointer events with pointer capture handle mouse, touch and pen. Positions are stored as percentages of the board, so layouts survive resizing, and are clamped so stickers cannot leave the lid. The last sticker touched is raised above the rest. Positions are saved in `localStorage` under `ik:draggable-stickers:<store>`; reset clears them. Reduced motion removes the lift transition.

## Accessibility
Stickers are real buttons: Tab reaches each one and the arrow keys move it (Shift for bigger steps), with a clear dashed focus ring. Each has an `aria-label`. A status line announces a reset. Touch dragging uses `touch-action: none` on stickers only, so the rest of the page still scrolls.

## Remix ideas
- A fridge door covered in magnet-style letters and photos, with a drop shadow instead of a die-cut border.
- A corkboard with pinned notes and polaroids that can be rearranged.
- A dress-up doll page where hats, scarves and glasses are the draggable pieces.
