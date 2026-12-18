# Windows with a taskbar
Windows that minimise into a bottom taskbar and come back when you click their button.

## What it is
A small desktop in a box: three overlapping windows, a dark panel at the bottom with launcher squares, one task button per window, and a clock. Minimise shrinks a window toward its task button; clicking the button brings it back. Clicking the front window's button minimises it again.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-minimise-taskbar` - root, tokens
- `__desk` - the wallpaper area that holds the windows
- `__win` (`--front`, `--min`, `--closed`) - a window; `data-ik-id` names it, `--ik-x`/`--ik-y` place it
- `__bar`, `__title`, `__ctl` - title strip with minimise and close buttons (`data-ik-act`)
- `__panel` - the taskbar
- `__launcher` - opens a window (`data-ik-open`)
- `__task` - one per window (`data-ik-task`), pressed when its window is in front
- `__clock` - hours and minutes

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-desk-a`, `--ik-desk-b` | wallpaper gradient |
| `--ik-panel`, `--ik-panel-edge`, `--ik-panel-text` | taskbar colours |
| `--ik-accent`, `--ik-accent-text` | active title and buttons |
| `--ik-win`, `--ik-win-ink` | window body |
| `--ik-idle-bar` | unfocused title colour |
| `--ik-speed` | minimise animation time |

Slots: the windows (add a section, a task button and a launcher with the same id), their content and the launcher letters.

## Behaviour
Minimise aims the shrink at the task button's position, then hides the window; restore brings it back to the front. Close removes the window and its task button until a launcher reopens it. Pressing inside a window raises it. The clock updates every 20 seconds. No data is stored. Reduced motion makes everything instant.

## Accessibility
All controls are real buttons with labels; task buttons expose `aria-pressed`; hidden windows get `aria-hidden` and `visibility: hidden` so they cannot be tabbed into. Focus rings are white on dark.

## Remix ideas
- A bottom dock with big icons and a bounce when a window minimises.
- Pastel pixel-art taskbar with a tiny pet that sleeps on the active button.
- A vertical taskbar on the left, as on a tiling-window desktop.
