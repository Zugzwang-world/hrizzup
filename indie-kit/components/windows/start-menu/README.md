# Start menu
A pastel start menu with nested entries, opened from a taskbar button, fully usable by keyboard.

## What it is
A tiny fake desktop at sunset with a Start button. The menu has a vertical banner on its side and nested submenus (Programs, then Games and Accessories; Documents; Settings), plus Find, Run and a "Shut down" that turns the screen off with a joke. Great as site navigation dressed up as an operating system.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [nenrikido.neocities.org](https://nenrikido.neocities.org/) - START button and panel with close, icon, site name, sitemap link, system info (OS Nenrikido 1.8, Host Neocities).

## Anatomy
- `.ik-start-menu` - root, tokens
- `__desk`, `__sun`, `__welcome`, `__note` - the desktop and its status note
- `__menu`, `__side`, `__list` - the menu panel, the vertical banner, the top-level list
- `__li` (`--open`), `__item`, `__glyph`, `__arrow`, `__sub` - an entry, its button, its symbols and its nested submenu
- `__rule` - separator
- `__off`, `__wake` - the shut-down screen and its wake button
- `__taskbar`, `__start`, `__tray`, `__clock` - the bottom bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink` | text |
| `--ik-menu`, `--ik-menu-edge` | menu face and outline |
| `--ik-hover`, `--ik-hover-text` | highlighted entry |
| `--ik-side-top`, `--ik-side-bottom` | banner gradient |
| `--ik-bar-a`, `--ik-bar-b` | taskbar gradient |
| `--ik-start` | Start button colour |
| `--ik-sky-a`, `--ik-sky-b`, `--ik-sky-c` | desktop sunset |

Slots: any entries; give a leaf `data-ik-launch="Name"` for its message, or put it in a nested `ul` for another level. For real navigation turn a leaf into a link.

## Behaviour
Start toggles the menu. Hover or click opens a submenu; clicking a leaf shows a message and closes the menu; clicking elsewhere closes it. The clock updates every 20 seconds. On narrow screens submenus open inline beneath their parent. Nothing is stored. No animation.

## Accessibility
Implements the menu pattern: `role="menu"` and `menuitem`, `aria-haspopup` and `aria-expanded`. Arrow keys move, Right opens a submenu, Left or Escape closes it, Home and End jump, Tab leaves. Focus returns to Start when the menu closes. Focus rings are yellow.

## Remix ideas
- A dark green hacker menu with monospace entries and a blinking cursor.
- Swap the sunset for photos of your town and make entries into real site sections.
- A two-column "kawaii" menu with sticker icons instead of glyphs.
