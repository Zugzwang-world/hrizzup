# Desktop icons grid
A little desktop of hand-drawn icons you can select and open into windows.

## What it is
A sage-green desktop with six CSS-drawn icons (document, folder, globe, disk, cat, bin). Click to select, double-click or Enter to open a small window with that icon's note, arrow keys to move around. A good way to present links, projects or an "about me" as a desktop.

## Seen on
Common indie-web pattern.

## Anatomy
- `.ik-desktop-icons-grid` - root, tokens
- `__desk` - the wallpaper area
- `__icons` - the listbox grid; each `__icon` is an option button with `data-ik-title` and `data-ik-text`
- `__art` (`data-ik-art="doc|folder|globe|disk|cat|bin"`) and `__name` - the drawn picture and its label
- `__layer`, `__win`, `__bar`, `__wtitle`, `__x`, `__wbody` - opened windows
- `__hint` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-desk`, `--ik-desk-dots` | wallpaper |
| `--ik-ink` | outlines and text |
| `--ik-label`, `--ik-label-bg` | icon label colours |
| `--ik-select`, `--ik-select-text` | selection highlight |
| `--ik-win`, `--ik-win-bar`, `--ik-win-bar-text` | opened windows |
| `--ik-icon-size` | icon picture size |

Slots: icon names, texts and picture type. To add a new picture, add a `data-ik-art` rule in the style sheet.

## Behaviour
Click selects one icon; clicking empty desktop clears the selection. Double-click or Enter opens a window (or raises it if it is already open); a window's x or Escape closes it and returns focus to its icon. Arrow keys move the selection by grid. Windows stack with a z-index counter. Nothing is stored. Reduced motion turns off the open animation.

## Accessibility
The grid is a labelled listbox of options with `aria-selected` and roving tab stops; windows have labels and real close buttons; the hint is a polite live region.

## Remix ideas
- Pixel-art icons on a beach-sunset wallpaper.
- Make icons into project cards that open a screenshot window.
- Add drag-and-drop to rearrange icons and remember their places.
