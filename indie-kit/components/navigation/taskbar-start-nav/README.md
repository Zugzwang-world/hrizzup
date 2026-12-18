# Taskbar start nav
A retro desktop shell where the Start menu is the site navigation and each page opens in a window.

## What it is
An invented "Burrow OS" desktop in sage and plum, with a taskbar along the bottom. The Start button opens a menu whose entries are the site's pages; choosing one loads it into the document window and names it on the taskbar. A live clock sits at the right.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [lilithpup.dev](https://lilithpup.dev/) - Footer rendered as a taskbar with a START button and OS-style icon, with badges and a date stamp.

## Anatomy
- `.ik-taskbar-start-nav` - root desktop shell
- `__desktop` with `__icons` and `__window` (`__titlebar`, `__body`, `__h1`, `__text`)
- `__menu` - the Start menu: `__banner`, `__items`, `__item` (`data-title`, `data-h1`, `data-text`), `__rule`
- `__bar` - taskbar: `__start`, `__logo`, `__task`, `__clock`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-desktop` | desktop colour |
| `--ik-face`, `--ik-light`, `--ik-dark`, `--ik-edge` | chrome and bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar and menu banner gradient |
| `--ik-text` | text |
| `--ik-select`, `--ik-select-text` | highlighted menu item |
| `--ik-focus` | focus outline |

Slots: menu entries (change `href` and drop the `data-*` attributes for real navigation), window content, desktop icons.

## Behaviour
Start toggles the menu; Up/Down move through items; Esc or a click elsewhere closes it; picking a page fills the window and the taskbar button. The clock updates every 30 seconds and when the tab returns. Nothing is stored; nothing animates. Set `data-ik-open="true"` on the root to show the menu already open on load (the demo does, so its screenshot shows the menu); focus is not moved.

## Accessibility
Start is a button with `aria-expanded` and `aria-controls`; items are real links, so with real hrefs they navigate normally. The window is a polite live region and decorative icons are hidden from assistive tech. Focus rings are dotted and visible.

## Remix ideas
- Pastel candy OS with rounded glossy taskbar.
- A dark terminal "launcher" at the bottom with a command palette feel.
- A ship's-bridge panel with a brass plaque as the Start button.
