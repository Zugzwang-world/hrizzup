# Custom right-click menu
A themed right-click menu that opens where you point, with real keyboard and touch routes to the same menu.

## What it is
A cosy garden-notebook page that replaces the browser's context menu with a small leaf-green menu. The demo actions are a little playful: press a flower sticker at the click point, dim the lamp, "copy" a tip, tear out the stickers. The menu stays inside the page and never traps you.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-custom-context-menu` - root; the right-click target, focusable
- `__head`, `__title` - notebook heading
- `__open` - a visible button that opens the same menu (touch and keyboard route)
- `__page` - the lined page content; `__tip`, `__date` are demo text
- `__status` - live message about the last action
- `__menu` / `__item` / `__rule` - the menu, its buttons and a separator
- `__sticker` - flowers placed by the demo action

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font for page and menu |
| `--ik-paper`, `--ik-line` | paper colour and ruled lines |
| `--ik-ink` | text colour |
| `--ik-accent` | title and sticker colour |
| `--ik-menu-bg`, `--ik-menu-ink` | menu body and text |
| `--ik-menu-hover`, `--ik-menu-hover-ink` | highlighted item |

Slots: the page text, the menu items (each a button with a `data-act`), and the `act()` function in `script.js` where each action lives.

## Behaviour
The `contextmenu` event is cancelled on the root and the menu opens at the pointer, clamped to the root's edges. A 550 ms long-press does the same for touch. The "Open the menu" button opens it beside itself. Arrow keys, Home and End move between items, Escape or Tab closes and returns focus, and clicking elsewhere, resizing or leaving the window closes it. Nothing is stored. With reduced motion the menu and stickers appear without animation.

## Accessibility
Uses `role="menu"` with `menuitem` buttons and arrow-key navigation. The keyboard menu key and Shift+F10 open it too, since browsers send them as context-menu events. The visible button covers anyone with neither mouse nor keyboard shortcuts. Actions are announced via a status line. Because only this one element is intercepted, the normal browser menu works everywhere else.

## Remix ideas
- A pixel-art operating-system desktop menu with beveled grey rows and a tiny icon each.
- A spooky grimoire menu with "Cast", "Curse", "Return to sender".
- A recipe-card menu offering "Scale to 6 servings" and "Add to shopping list".
