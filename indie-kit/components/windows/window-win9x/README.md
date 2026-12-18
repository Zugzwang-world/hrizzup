# Window (grey bevel)
A classic grey bevelled window with a gradient title bar, menu, status bar and working control buttons.

## What it is
The 90s desktop window, rebuilt in our own CSS: raised bevels drawn with stacked inset shadows, a navy title bar that goes grey when the window loses focus, and three little buttons that really roll up, widen and close the window. The body is an editable text box that remembers what you typed.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [lazer-bunny.neocities.org](https://lazer-bunny.neocities.org/) - Each panel has bubble icon, heading and dash, box, x glyph controls.
- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - Panels MOOD, BUTTON, UPDATES, GALLERY, STATS with X-button headers like closable windows.
- [eggramen.neocities.org](https://eggramen.neocities.org/) - Heading with minimise, maximise, close glyphs.
- [qtbeans.neocities.org](https://qtbeans.neocities.org/) - Webring widget presented as a classic OS dialog.

## Anatomy
- `.ik-window-win9x` - root, holds the tokens and the width
- `__frame` - the bevelled outer window (focus target, drives the active title colour)
- `__titlebar`, `__icon`, `__title`, `__controls` - the title strip and its parts
- `__btn--min`, `__btn--max`, `__btn--close` - buttons, glyphs drawn in CSS
- `__menu` / `__menuitem` - menu strip; each item shows a joke in the status bar
- `__body` / `__text` - the sunken editable area
- `__status`, `__msg`, `__count` - status bar
- `__restore` - desktop icon that appears after closing and brings the window back

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | UI font and text-area font |
| `--ik-face` | window and button face colour |
| `--ik-light`, `--ik-mid`, `--ik-dark` | bevel highlight, shade, outline |
| `--ik-title-a`, `--ik-title-b` | active title bar gradient |
| `--ik-inactive-a`, `--ik-inactive-b` | title bar when unfocused |
| `--ik-title-text` | title text colour |
| `--ik-paper`, `--ik-ink` | text area background and text |
| `--ik-width` | normal width (the widened state uses a larger one) |

Slots: the title text, the menu items and their messages (`data-ik-msg`), the text area content, the restore icon label.

## Behaviour
Roll-up hides the menu, body and status bar. The middle button (or a double-click on the title) toggles a wider window. Close hides the window and shows a desktop icon; click it to reopen. The text is saved to `localStorage` under `ik:window-win9x`. No animation, so reduced motion changes nothing.

## Accessibility
All controls are real buttons with labels and a dotted focus ring; the status message is a polite live region; the text area has a hidden label.

## Remix ideas
- Hot-pink and lime "candy" bevels with a rainbow title bar.
- Dark mode: charcoal face, amber title bar, green text area.
- Swap the text area for an image or a guestbook list inside the same frame.
