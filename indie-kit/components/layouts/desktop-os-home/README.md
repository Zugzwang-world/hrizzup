# Desktop OS home
The whole page as a retro desktop: icons, draggable windows, a Start menu, taskbar buttons and a clock.

## What it is
A homepage that pretends to be an operating system. Content lives in windows that open from desktop icons or the Start menu, can be dragged, minimised to the taskbar and closed. Under 560px each window fills the width and icons move to the bottom.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [win99.dev](https://win99.dev/) - Whole site is a desktop between Windows 98, Me and 2000 with CE and webOS-style mobile shells.

## Anatomy
- `.ik-desktop-os-home` - root, fills its container's height
- `__desk` - the desktop surface; `__icons` and `__icon` (buttons with `data-ik-icon`)
- `__window` (`data-ik-window`, `data-ik-title`, `data-ik-x`, `data-ik-y`) with `__titlebar`, `__wtitle`, `__wbtn` and `__wbody`
- `__bar` - taskbar with `__start`, `__tasks` (buttons are built by the script), `__clock`, `__menu`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-desktop` | desktop colour |
| `--ik-chrome`, `--ik-chrome-light`, `--ik-chrome-dark` | window and bar bevels |
| `--ik-title-a`, `--ik-title-b` | active title bar gradient |
| `--ik-ink`, `--ik-select` | text and selected label |

Slots: add a window with a matching icon (`data-ik-icon="name"`) and menu item (`data-ik-launch="name"`).

## Behaviour
Clicking an icon selects it; a second click or Enter opens its window. Windows come to the front on press, drag by the title bar inside the desktop, minimise to a taskbar button or close. The taskbar button toggles minimise. The clock updates every 15 seconds and pauses on hidden tabs. Nothing is stored and nothing animates.

## Accessibility
Everything operable is a real button; the Start button reports `aria-expanded`; Escape closes the menu; focus outlines are dotted and visible. Dragging has no keyboard alternative, but every window is readable where it opens.

## Remix ideas
- A dark terminal "window manager" with tiled windows and no icons.
- Pastel bubble-glass windows with a dock instead of a taskbar.
- A pixel-art fantasy "spellbook desktop" where icons are runes.
