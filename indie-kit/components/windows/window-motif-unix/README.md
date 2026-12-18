# Chunky workstation window
Three slab-framed windows on a stippled desktop: drag, raise, roll up, zoom and iconify, in the style of a 90s Unix workstation.

## What it is
A desktop of heavy, ridged windows with square title-bar buttons: a roll-up button on the left, centred title, iconify and zoom on the right. The file window has a selectable list with a preview, the second a pulsing meter, the third a to-do note.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-motif-unix` - root, the desktop area; holds the tokens
- `__win` (`--files`, `--load`, `--note`; state classes `--active`, `--zoomed`, `--shaded`) - one window
- `__bar`, `__title`, `__btn` (`--menu`, `--min`, `--max`) - title bar parts; buttons carry `data-ik-act`
- `__menubar`, `__client`, `__status` - menu strip, content area, status line
- `__list`, `__preview`, `__note` - the file browser; `__meter` - the pulsing bars; `__mono` - the to-do text
- `__dock` and `__icon` - where iconified windows wait; the script builds the icons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | UI and monospace fonts |
| `--ik-face` | window and button face |
| `--ik-hi`, `--ik-lo`, `--ik-edge` | bevel light, bevel shadow, outline |
| `--ik-title-on`, `--ik-title-off` | active and inactive title bars |
| `--ik-ink` | text |
| `--ik-border` | thickness of the chunky frame |

Slots: window titles, the file list entries and their `data-ik-note` previews, the to-do text, and the window positions in `style.css`.

## Behaviour
Pressing a window raises it; dragging a title bar moves it inside the desktop; the left button rolls it up to its title bar; zoom fills the desktop and restores the old spot; iconify hides it and leaves a dock icon that brings it back. Arrow keys move the file selection. Nothing is stored. Reduced motion stops the meter.

## Accessibility
All window controls are real buttons with labels and visible focus; the file list is a keyboard listbox with arrow keys and the preview is a polite live region. Dragging is a pointer extra, never required.

## Remix ideas
- A warm beige-and-orange skin with rounded title bar buttons for a cosy home-lab page.
- Monochrome 1-bit look with dithered title bars and a black desktop.
- Swap the file list for a link directory of your favourite sites, with previews as site blurbs.
