# Footer taskbar with Start
A page with no header: all navigation lives in a bevelled footer taskbar with a START menu, task buttons, badges and a live date stamp.

## What it is
A site footer dressed as a desktop taskbar. A START button opens a menu of the main pages, task buttons mark where you are, and the tray on the right holds two little badges and the current date and time.

## Seen on
- [lilithpup.dev](https://lilithpup.dev/): a footer rendered as a taskbar with a START button, an OS-style icon, badges and a date.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-footer-taskbar-start` - root footer
- `__menu` - the pop-up menu, with `__side` (vertical name strip), `__items`, `__item`, `__rule`
- `__bar` - the strip itself: `__start` (button, with `__logo`), `__grip`, `__task` buttons
- `__tray` - holds `__badge` links and the `__date` (`__day`, `__time`)
- `__ico` - tiny CSS icons (`--home`, `--diary`, `--art`, `--links`, `--guest`, `--off`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | typeface and base size |
| `--ik-face` | bar and button face |
| `--ik-light`, `--ik-dark`, `--ik-black` | the three bevel edges |
| `--ik-ink` | text |
| `--ik-accent`, `--ik-accent-ink` | menu side strip and highlighted item |
| `--ik-tray` | tray background |

Slots: menu items, task names, badge text, the vertical OS name.

## Behaviour
START toggles the menu; clicking elsewhere or pressing Escape closes it; arrow keys move between items. Picking an item moves the pressed state to the matching task button (demo only). The date and time come from the visitor's clock and refresh every 15 seconds (every minute with reduced motion). Nothing is stored.

## Accessibility
Real buttons and links, `aria-expanded` on START, visible dotted focus rings, no flashing. Below 480px the task labels collapse to icons so the bar never scrolls sideways. Reduced motion removes the menu's pop animation.

## Remix ideas
- A pastel bubblegum bar with a heart START button.
- A top-docked menu bar in monochrome for a minimal zine.
- A terminal-style bar with `[menu]` and a blinking prompt.
