# Favourites bar
A browser-style favourites bar with page links and drop-down folders, set inside an early-2000s blue window that shows the page you pick.

## What it is
The row of saved pages under a browser's address box. Plain entries go straight to a page; folder entries open a small menu of more pages. The demo window shows which page you chose, so you can see the current-page state work.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bookmarks-bar` - root, the whole browser window (title bar `__title`, `__tools`, `__view`, `__status` are demo chrome)
- `__bar` - the favourites strip, a `nav`
- `__items` and `__item` - one cell per entry
- `__entry` - a link or a folder button (`__folder`), with an icon (`__ico--page`, `--folder`, `--star`) and `__caret`
- `__menu` and `__menuitem` - the drop-down; `__menu--right` opens towards the left for the last folder

## Customise
| Token | Controls |
|---|---|
| `--ik-face` | window face |
| `--ik-title-1`, `--ik-title-2`, `--ik-title-text` | title bar |
| `--ik-bar-1`, `--ik-bar-2` | favourites strip gradient |
| `--ik-edge` | borders |
| `--ik-hover` | hover colour |
| `--ik-text`, `--ik-font` | text |

Slots: entries and menu items. Links with `data-ik-page` update the demo view; on a real site use plain `href`s and delete the `preventDefault` in the script.

## Behaviour
Clicking a folder opens its menu; opening another one closes the first, and while a menu is open, hovering another folder moves it across. Choosing a page marks it current (and its folder), updates the fake address box, shows that link's `data-ik-blurb` text, adds it to the top of the "History: today" list (five entries kept, in memory only) and closes the menu. A click elsewhere closes menus. Entries wrap onto a second row on narrow screens. Nothing is stored and nothing animates.

## Accessibility
Menu button pattern: `aria-haspopup`, `aria-expanded`, `role="menu"`, `role="menuitem"`. Left and Right move along the bar, Down opens a folder and moves into it, Up and Down move inside, Esc closes and gives focus back to the folder. The fake toolbar is `aria-hidden`.

## Remix ideas
- A hand-made paper "bookmark ribbon" row with ribbons of different colours hanging from a book spine.
- A dark terminal tab bar where folders open as `ls` listings.
- A pastel kawaii bar of sticker-shaped favourites, each folder a little backpack.
