# Draggable windows
Three zine-style windows on a desk that you can drag around, with focus stacking and keyboard nudging.

## What it is
A desk full of thick-bordered paper windows. Grab a title bar and move one; click or focus any window and it jumps to the front. Windows stay inside the desk, and a "Tidy desk" button puts everything back. Works with mouse, touch, pen and keyboard.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [nenrikido.neocities.org](https://nenrikido.neocities.org/) - Drag cards by their header to move them.

## Anatomy
- `.ik-window-draggable` - root, tokens and `data-ik-step` (keyboard nudge in px)
- `__bar`, `__hint`, `__tidy` - instructions and the reset button
- `__desk` - the positioned area that clips and bounds the windows
- `__win` (`--pink`, `--mint`, `--yellow`, `--active`, `--dragging`) - one window; `data-ik-x` and `data-ik-y` are its starting position in per cent
- `__title` - the drag handle and focus target
- `__content` - the body

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink` | borders and text |
| `--ik-desk` | desk colour |
| `--ik-pink`, `--ik-mint`, `--ik-yellow` | window title colours |
| `--ik-shadow` | hard shadow colour |
| `--ik-border` | border thickness |
| `--ik-desk-height` | height of the desk |
| `--ik-win-width` | width of each window |

Slots: any number of `__win` sections with their own title and content.

## Behaviour
Pointer events with capture move a window while its title is held; position is clamped to the desk. Focus or press raises a window by giving it the next z-index. Arrow keys on a focused title move it by the step. Resizing the page re-clamps windows. Nothing is stored. Reduced motion has no effect as nothing animates.

## Accessibility
Each window is a labelled section; titles are focusable with a dashed outline; keyboard users can move and raise windows without a pointer; windows can never leave the desk.

## Remix ideas
- Pastel desktop with polaroid-style windows and tape on the corners.
- Dark mode with neon borders for a cyber zine.
- Add a close button and a pile of "lost" windows to rescue.
