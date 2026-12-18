# Retired socials list (shrug)
A file-titled box listing social accounts you no longer use, each name struck out and replaced by a shrugging placeholder word.

## What it is
The cheerful opposite of a "find me on" list: a little log of the places you have left. Every old account name is crossed out, a dotted leader runs across the row, and where the handle would be there is just a pill saying "poof", "dunno", "meh" or "gone" with a shrug after it. Hovering a row makes its pill wiggle.

## Seen on
- [uraincandy.neocities.org](https://uraincandy.neocities.org): below the about box, a short list of former social accounts with every entry swapped for a shrugging stand-in word. Ours is an original rebuild of the idea; the platform names, words and look are our own.

## Anatomy
- `.ik-retired-socials-shrug` - root section, holds the tokens
- `__title` - the file-name title bar
- `__intro` - the line above the list
- `__list` and `__row` - one row per old account
- `__icon` - a round glyph badge for the platform
- `__name` - the struck-out account name, with `__sr` saying "(closed)" to screen readers
- `__leader` - the dotted line that stretches across the row
- `__word` - the placeholder pill; the shrug is added by CSS
- `__foot` - the sign-off line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole box |
| `--ik-bg`, `--ik-ink` | box background and text |
| `--ik-border` | border and drop shadow |
| `--ik-title-bg`, `--ik-title-ink` | title bar and icon badges |
| `--ik-dead-ink` | struck-out names and footer |
| `--ik-leader` | dotted leaders and dividers |
| `--ik-pill-bg`, `--ik-pill-ink` | placeholder word pills |
| `--ik-radius` | corner rounding |
| `--ik-wiggle-time` | length of one hover wiggle |

Slots: the title, the intro line, each row's icon glyph, old account name and placeholder word, and the footer line.

## Behaviour
No script. Rows wrap on narrow screens, the leader shrinks to fill whatever space is left, and hovering a row wiggles its pill twice. With reduced motion the wiggle is off.

## Accessibility
Names use `<s>` plus a hidden "(closed)" so the meaning is spoken, not just shown. Icons, leaders and the CSS shrug are decorative. Text colours sit at readable contrast on the pale box.

## Remix ideas
- Grey terminal version: monospace font, green pills reading `404`.
- Add a year to each row ("left in 2019") for a tiny timeline.
- Pair it with an about-me card as the second box in a stack of file windows.
