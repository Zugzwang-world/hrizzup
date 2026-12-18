# Dropdown menu (CSS)
A menu bar whose drop-downs open on hover, on keyboard focus, or on tap.

## What it is
A phosphor-amber menu bar for a pretend pirate-radio site. The menus are plain nested lists that CSS reveals with `:hover` and `:focus-within`, so the core works even with no script. A small script adds tap-to-toggle, arrow keys and Esc.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-dropdown-menu-css` - root `<nav>`, holds the tokens
- `__bar` - the top-level list
- `__item` - one top-level entry; gets `is-open` or `is-dismissed` from the script
- `__trigger` - a `<button>` (has a menu) or a plain link (no menu)
- `__menu` - the drop-down list of links

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bar-bg` | bar background |
| `--ik-text` | text colour |
| `--ik-hover-bg`, `--ik-hover-text` | highlighted item |
| `--ik-menu-bg`, `--ik-menu-border` | drop-down panel and bar rule |
| `--ik-focus` | keyboard focus outline |
| `--ik-menu-width` | drop-down width |

Slots: top-level labels, menu entries and their `href`s.

## Behaviour
Hover or focus inside an item shows its menu. Clicking a button toggles it (for touch) and closes the others; clicking elsewhere closes all. Down arrow opens and enters a menu, Up and Down move through it, Left and Right move across the bar, Esc closes and returns to the trigger. Nothing is stored. Reduced motion removes the fade and slide.

## Accessibility
Triggers are real buttons with `aria-haspopup` and a live `aria-expanded`; menus are lists of links reachable by Tab. Focus is shown with a dashed outline. Contrast is above 4.5:1.

## Remix ideas
- Pastel pill menu for a kawaii shrine with sparkle bullets.
- Win9x-look grey menu bar with underlined hotkey letters.
- A vertical flyout version for a sidebar.
