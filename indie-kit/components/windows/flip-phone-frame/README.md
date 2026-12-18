# Flip phone frame
A clamshell mobile phone whose lid really swings shut, with a small working inbox on its green LCD and a keypad that dials.

## What it is
Your content inside an early-2000s flip phone. Open, the lid shows a text-message inbox you can move through with the navigation ring or read with the soft keys. Press any digit and the screen switches to a dialler. Closed, the lid folds down over the keypad and its outer window shows the time.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flip-phone-frame` - root; tokens and `data-ik-open` (`true` or `false`)
- `__phone` - the 3D stage; `__lid` is the hinged half with `__front` (screen side) and `__back` (outer display, `__outer`)
- `__lcd` with `__status`, `__view` (inbox, message, dial) and `__softs` - the screen
- `__base` - the keypad half: `__navrow` (`__soft`, `__ring`, `__nav`), `__callrow` (`__call`), `__pad`
- `__flip` - the open and close button under the phone

## Customise
| Token | Controls |
|---|---|
| `--ik-body-a`, `--ik-body-b` | metallic body gradient |
| `--ik-body-edge` | outlines and hinge |
| `--ik-lcd-bg`, `--ik-lcd-ink` | screen colours |
| `--ik-key`, `--ik-key-ink` | key caps |
| `--ik-accent` | OK key and flip button |
| `--ik-flip-time` | how long the lid takes to swing |

Slots: the messages (`<li>` with `data-ik-from` and `data-ik-body`), the outer display text, and the three soft-key labels in the script's `labels` table.

## Behaviour
The flip button toggles `data-ik-open`; CSS rotates the lid 180 degrees around its bottom edge and slides the phone down to re-centre it. While closed the screen and keypad are inert. Keys call one handler: up and down move the selection, OK or the left soft key opens a message, digits start the dialler, Call fakes a call, End clears and goes home. Nothing is stored. Reduced motion makes the flip instant.

## Accessibility
Every key is a real, labelled button with a visible focus ring, so the whole phone works from the keyboard. The dialled number is a polite live region. A closed phone cannot be reached by keyboard or screen reader, apart from the button that opens it.

## Remix ideas
- A hot-pink shell with a glitter sticker and a rainbow LCD.
- A black business model with an orange outer display and a monochrome inbox.
- A turquoise phone with a tiny pet that lives on the screen between messages.
