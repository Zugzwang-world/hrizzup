# Keypad numbered nav
Navigation as a phone keypad: numbers 0-9 plus star and hash each go to a page, shown on a green LCD, with a matching shortcut sheet.

## What it is
Every page gets a number, like speed-dial. Press a key (tap it, or type the digit) and the little screen shows that page. Star goes back, zero picks a random page, hash lists all pages. Next to the phone, a printed-style sheet lists the same numbers as plain links.

## Seen on
- [tabf5.com](https://tabf5.com/): navigation as a numbered list from 0 to 9 plus star and hash, each number paired with a label, like phone keypad shortcuts.

Ours is an original rebuild of the idea, with our own phone, pages and copy.

## Anatomy
- `.ik-keypad-numbered-nav` - root and tokens
- `__phone`, `__brand`, `__lcd` (with `__lcd-bar`, `__lcd-key`, `__lcd-title`, `__lcd-text`, `__lcd-list`) - the handset and screen
- `__pad` - the twelve key buttons (`data-ik-key`, `data-ik-label`, `data-ik-text`)
- `__sheet`, `__sheet-list` - the shortcut sheet, built from the keys

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-lcd-font` | fonts |
| `--ik-body`, `--ik-body-dark` | handset colours |
| `--ik-key`, `--ik-key-ink` | key face and number |
| `--ik-lcd-bg`, `--ik-lcd-ink` | screen |
| `--ik-accent` | current item |
| `--ik-sheet-bg` | sheet paper |

Slots: each key's `data-ik-label` and `data-ik-text`; real sites would put a link target in `data-ik-href` and navigate in the `go` function.

## Behaviour
Pressing a number shows its page on the screen and in the sheet, and remembers where you came from for star. Zero picks a different page at random. Hash lists the pages on the screen. Digits typed on the keyboard press the keys, except when focus is in a text field. Nothing is stored and nothing animates apart from a quick key press.

## Accessibility
Keys are buttons with visible focus; the keyboard shortcuts are an addition, never the only way in; the screen is a polite live region; the current page is marked with `aria-current` on key and sheet link.

## Remix ideas
- A rotary dial: choose a number by dragging the finger wheel, with a ticking sound on opt-in.
- A pastel flip phone that opens to reveal the pad.
- A calculator-style keypad for a nerdy site, with the LCD in red seven-segment digits.
