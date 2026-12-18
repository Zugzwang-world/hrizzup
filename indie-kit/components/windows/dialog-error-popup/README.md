# Error dialog (text-mode)
A boxy "fatal error" dialog drawn like a text-mode screen, with an icon, a details toggle and an OK button.

## What it is
A joke error message for a guestbook, a 404 or a fake loading gag. It sits inside a blue text-mode screen: double-line border, a hard block shadow, a red icon tile and a title that cuts through the top edge. Pressing Continue raises the dialog with a little shake and a two-note square-wave "bonk".

## Seen on
Common indie-web pattern.

Our survey of popular Neocities sites saw versions of it on:

- [underwhite.neocities.org](https://underwhite.neocities.org/home) - A 'Secret Unlocked' popup with a close X holding a hidden link.

## Anatomy
- `.ik-dialog-error-popup` - root, tokens, `data-ik-sound` (`on` or `off`)
- `__screen` - the blue screen the dialog lives in
- `__line`, `__trigger`, `__count` - the fake console text, the button that causes the error and the tally
- `__veil` - dimming layer over the screen
- `__box`, `__title` - the dialog and its title plate
- `__icon`, `__msg`, `__more` - icon, message and expandable details
- `__btn--details`, `__btn--ok` - the buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-screen`, `--ik-screen-text` | screen colours |
| `--ik-box`, `--ik-box-ink`, `--ik-box-edge` | dialog face, text and border |
| `--ik-shadow` | block shadow colour |
| `--ik-icon-bg`, `--ik-icon-ink` | icon tile |
| `--ik-title-bg`, `--ik-title-ink` | title plate |
| `--ik-key-bg` | Continue key colour |
| `--ik-shake` | shake duration |

Slots: the title, the message, the details text and the console lines.

## Behaviour
Continue opens the dialog, counts the error, shakes the box and plays a short beep synthesised with WebAudio (only after the click). OK or Escape closes it and returns focus. Tab stays inside the dialog. Details toggles a second paragraph. Nothing is stored. Reduced motion removes the shake; the sound can be turned off with `data-ik-sound="off"`.

## Accessibility
The box is `role="alertdialog"` with a label and description; focus moves to OK on open and back to the trigger on close; Escape works; the error count is a polite live region.

## Remix ideas
- A pastel "oopsie" version with a cloud icon and rounded buttons.
- Swap the screen for amber-on-black and make the title say "Kernel panic".
- Chain several errors that each say something slightly worse.
