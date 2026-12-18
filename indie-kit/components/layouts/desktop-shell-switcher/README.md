# Desktop shell switcher
A whole site as a pretend desktop with five switchable looks: three retro desktop shells and two pocket-sized phone shells.

## What it is
The page is an operating system called Plum. Icons open draggable windows (Read Me, Pictures, Display, Bin), a taskbar tracks them, and a Start menu opens things. The Display window (or "Next shell") swaps the entire shell live between **Classic** (grey bevels, teal desk), **Millennium** (silver, sky gradient, soft corners), **Pro** (slate blue, busy bars), **Pocket** (a handheld: bar on top, every window full screen) and **Cards** (a dark phone with floating cards and a dock). All names and art are invented.

## Seen on
A whole site that is a desktop between three Windows-era looks, with handheld and card-style mobile shells, as seen on [win99.dev](https://win99.dev/). This is an original rebuild of the idea with our own names, colours and code.

## Anatomy
- `.ik-desktop-shell-switcher` - root; `data-ik-shell` picks the active shell
- `__desk`, `__icons`, `__icon`, `__glyph`, `__label` - the desktop and its icons
- `__win` with `__title`, `__btns`, `__tb`, `__body` - windows
- `__menu` - the Start menu
- `__bar`, `__start`, `__tasks`, `__task`, `__tray` - the taskbar

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-desk`, `--ik-desk-image` | desktop colour and wallpaper |
| `--ik-face`, `--ik-light`, `--ik-shadow`, `--ik-dark` | bevel colours |
| `--ik-text`, `--ik-icon-text` | text colours |
| `--ik-title-from`, `--ik-title-to`, `--ik-title-text` | title bar gradient |
| `--ik-bar-bg`, `--ik-accent`, `--ik-radius` | taskbar, highlight, corner softness |

Each shell is just a block of token values under `[data-ik-shell="..."]` plus a few layout rules for the two handheld shells; add a sixth by copying one. Window content lives in the HTML.

## Behaviour
Click an icon to open a window, click a title bar to focus, drag it on the wide shells, minimise from the title bar or the taskbar. The chosen shell is saved in `localStorage` (`ik:desktop-shell-switcher`). The clock updates every 30 seconds. The Bin's Restore buttons remove their rows. Under reduced motion all transitions stop (there are few).

## Accessibility
Icons, title buttons, taskbar buttons and menu items are real buttons; the shells are real radio buttons; Escape closes the Start menu; windows have labels. Dragging is pointer only, but every action also works by keyboard.

## Remix ideas
- A cosy-pink "sticker-sheet OS" with rounded windows and a bubbly taskbar.
- A green-phosphor workstation shell with only text icons.
- Turn each icon into one of your site's sections (About, Gallery, Links) and keep the Display window for themes.
