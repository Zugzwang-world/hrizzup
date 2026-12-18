# Window (1-bit striped)
A black-and-white window with a striped title bar, close box, zoom box and a roll-up-by-double-click title.

## What it is
The monochrome desktop window: hard 1-pixel lines, a title bar made of horizontal stripes with the name on a white plate, a square close box on the left and a zoom box on the right. Double-click the title and the window rolls up like a blind.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-mac-classic` - root, tokens and width
- `__win` - the bordered window with a hard drop shadow
- `__titlebar`, `__title`, `__box--close`, `__box--zoom` - the striped strip and its two boxes
- `__infobar` - small status line under the title
- `__body`, `__heading` - the scrolling document
- `__icon`, `__page`, `__label` - the desktop icon that returns after closing

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink`, `--ik-paper` | the two colours (swap for green-on-black or blue-on-cream) |
| `--ik-stripe-gap` | legacy stripe spacing hint |
| `--ik-shadow` | drop shadow colour |
| `--ik-select`, `--ik-select-text` | icon label highlight |
| `--ik-width` | normal width |
| `--ik-body-height` | height of the document area |

Slots: title, info bar texts, document content, icon label.

## Behaviour
Close hides the window and shows an icon to bring it back. The zoom box toggles between a short and a tall window. Double-click (or Enter or Space on the focused title bar) rolls the window up into its title. Nothing is stored; there is no animation.

## Accessibility
Close and zoom are real buttons with labels; the title bar and scroll area are focusable with visible dotted outlines; the document scrolls by keyboard once focused.

## Remix ideas
- Amber-on-black phosphor version with a dotted desktop.
- A diary window per month, each rolled up until clicked.
- Add a fat scroll arrow set and make it a read-me for a zip file download page.
