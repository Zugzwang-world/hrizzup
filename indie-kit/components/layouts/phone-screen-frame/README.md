# Phone screen frame
A whole site shown inside the green LCD of a flip phone, navigated with its keys.

## What it is
A two-part page: a side column explaining the joke and the controls, and a hand-built flip phone (lid with speaker and screen, hinge, base with soft keys, arrow pad and number keys). The LCD holds a six-item menu and six tiny views: messages, about, an ASCII photo, links, ringtones and settings (with a working backlight toggle).

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-phone-screen-frame` - root and page shell
- `__info` with `__kicker`, `__title`, `__blurb`, `__tips`, `__legal`
- `__phone` - `__lid` (`__speaker`, `__lcd`), `__hinge`, `__base`
- `__lcd` - `__status`, several `__view`s (`data-ik-view`), `__menu`, `__soft`
- `__pad` with `__key` buttons (`data-ik-act`); `__keys` number buttons (`data-ik-num`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-lcd-font` | page font and screen font |
| `--ik-body`, `--ik-body-dark`, `--ik-body-light` | phone plastic colours |
| `--ik-lcd-bg`, `--ik-lcd-ink` | LCD background and text |
| `--ik-lcd-select` | selected row colour |
| `--ik-text` | side text colour |
| `--ik-accent` | highlight colour in the side column |

Slots: each view's content, menu labels (keep `data-ik-open` and `data-ik-view` names matching), the side column text.

## Behaviour
Up and down move the highlight; OK or a click opens the item; Back (or Escape or Backspace) returns to the menu; number keys 1-6 jump straight in. The settings toggle dims the screen. Nothing is stored and nothing animates.

## Accessibility
Every key is a real button with a label; the LCD is a polite live region; arrow keys and Escape work from anywhere in the component. Dark olive text on the pale LCD is above 10:1; the dimmed state stays above 4.5:1.

## Remix ideas
- A chunky handheld game console with a pixel-art menu.
- A bar-style phone with an amber screen and a T9 keypad.
- A tiny e-reader frame showing blog posts in a narrow column.
