# Retro toasts and alerts
Old-desktop notice windows that slide in as toasts with a countdown bar, plus a proper OK/Cancel alert dialog.

## What it is
A desktop scene where buttons send four kinds of notice (info, success, warning, error) to a corner stack, and a "Big dialog" button opens a modal-style alert. Everything is built with bevelled borders and no images.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-toast-alerts-retro` - root, the whole desktop; `data-ik-time`
- `__desk`, `__icon`, `__glyph` - desktop and icons
- `__panel` - the control window; `__buttons`, `__btn`
- `__dialog`, `__body`, `__sign` - the alert dialog
- `__stack` - live region holding `__toast` items (`--info`, `--ok`, `--warn`, `--error`)
- `__bar`, `__x`, `__msg`, `__timer` - parts of a toast

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-desktop` | desktop colour |
| `--ik-face`, `--ik-light`, `--ik-shadow`, `--ik-dark` | window bevel colours |
| `--ik-title` | title bar |
| `--ik-info`, `--ik-ok`, `--ik-warn`, `--ik-error` | notice colours |
| `--ik-slide-time` | slide-in time |

Slots: messages in `script.js`, dialog text, `data-ik-time`.

## Behaviour
Each button pushes a toast that slides in, counts down and leaves; hovering pauses it, the x closes it, and at most four stay. The dialog opens in place, moves focus to OK and closes on OK, Cancel or Escape. Two toasts greet the visitor on load. Nothing is stored.

## Accessibility
Toasts live in `role="status"` with `aria-live="polite"`. Close buttons have names. Dialog is `role="alertdialog"` and returns focus. Reduced motion removes the slide, fade and timer bar.

## Remix ideas
- Kawaii sticker toasts with bouncing hearts and rounded corners.
- A green-screen terminal with `[WARN]` lines that type in.
- Gothic parchment notices sealed with a wax dot.
