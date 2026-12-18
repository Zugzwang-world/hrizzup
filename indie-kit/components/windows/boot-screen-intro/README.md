# Boot screen intro
An amber BIOS boot sequence with a counting memory test, skippable, that ends on a press-any-key prompt and reveals the site menu.

## What it is
A site intro dressed as a computer starting up: a header strip, drive checks, a memory counter that climbs, and a screeching modem line, all on a scanlined amber CRT inside a beige monitor case. When it finishes (or when you skip it) a prompt appears; one more key press or click reveals a menu card with the real site links.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [win99.dev](https://win99.dev/) - Starting Windows_ code-style loading text.

## Anatomy
- `.ik-boot-screen-intro` - root, monitor case and tokens
- `__crt` - the screen; `__head` - BIOS header strip; `__badge` - pixel quill logo in the corner (inline SVG, hidden below 560px)
- `__text` - where the boot lines are printed (`__ok`, `__dim` colour the lines)
- `__prompt`, `__caret` - the press-any-key line
- `__site`, `__site-title`, `__site-line`, `__menu`, `__link` - the revealed site card
- `__bar`, `__hint`, `__btn` - Skip and Reboot controls

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and text size |
| `--ik-phosphor`, `--ik-dim`, `--ik-ok` | text colours (try green or white) |
| `--ik-bg` | screen colour |
| `--ik-head-bg`, `--ik-head-text` | header strip |
| `--ik-bezel` | monitor case |

Slots: the `LINES` array at the top of `script.js` (delay, text, kind where kind is `ok`, `dim`, `mem` for the memory counter, or empty), the header text, the site card, `data-ik-speed` and `data-ik-autoplay="false"` to start already finished.

## Behaviour
Lines print one by one on timers; the memory line counts up. Any key, a click, Esc or Skip jumps to the end. The next press shows the site card and focuses its first link. Reboot plays the sequence again. Timers stop when the page is left. Nothing is stored. Reduced motion prints everything about twenty times faster and removes blinking and the card's reveal.

## Accessibility
Skip and Reboot are native buttons, the boot text is a polite live region, links are real anchors with a visible highlight on focus, and the intro can always be skipped from the keyboard.

## Remix ideas
- Green-on-black mainframe boot with a lot more lines and a login prompt.
- A cosy "loading the cottage" intro using soft cream text and a kettle sound label.
- A spaceship start-up check that ends on a map of the site as a star chart.
