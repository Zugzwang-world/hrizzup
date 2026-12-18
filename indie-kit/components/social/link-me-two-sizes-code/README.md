# Link me, two sizes
A "link me" index card with an 88x31 and a 32x32 button drawn in pure CSS, each with copyable HTML.

## What it is
The corner of a site where you invite people to link back. Both buttons are shown three times life-size so the pixel art is visible, with a code box and a Copy button under each. The moth is made from box-shadows, so there are no image files; the code you hand out assumes visitors save a real image to their own host.

## Seen on
Inspired by the "link me" area offering 88x31 and 32x32 buttons with copyable code on [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-link-me-two-sizes-code` - root and tokens
- `__title`, `__intro` - the stamped heading and the invitation
- `__sizes` holding two `__size` cards, each with `__label`, a `__btn` (`--wide` or `--tiny`) containing the `__moth` pixels and `__word`, a `__codelabel`, a `__code` textarea and a `__copy` button
- `__status` - the polite confirmation line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | text and code fonts |
| `--ik-card`, `--ik-ink`, `--ik-line` | notebook paper, text and ruling |
| `--ik-stamp` | stamp, status and focus colour |
| `--ik-btn-a`, `--ik-btn-b`, `--ik-btn-ink` | button gradient and text colours |
| `--ik-zoom` | how many times life-size the buttons are drawn |

Slots: the heading, the intro, each button's words and glyph, and the code text (edit the textarea).

## Behaviour
Focusing a code box selects its text. Copy code writes it to the clipboard and confirms in the status line; if the browser refuses, the text stays selected and the line says to press Ctrl+C. Nothing is stored. The zoom drops on small screens.

## Accessibility
Buttons are links with explicit labels giving their sizes; the textareas are read-only but focusable with proper labels; the status line is a live region. Hover movement is a short lift, removed under reduced motion.

## Remix ideas
- A rubber-stamp sheet where each size is a different ink colour.
- A vending machine with the buttons as products and code in the tray.
- Kawaii sticker backing cards with the code on the reverse.
