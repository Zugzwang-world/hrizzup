# Blink text
Blinking text with safe timing: one slow on-off beat per cycle, a built-in stop switch and no JavaScript.

## What it is
The infamous blink, minus the headaches. Words fade out for a short beat and return, never faster than about once a second. The demo is a hand-painted under-construction sign for an invented pond fan site: a striped hazard band, a box-shadow pixel frog in a hard hat, a what's-new list with NEW! / COMING SOON / FIXED! badges, and a painted checkbox that turns all blinking off.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-blink-text` - root, tokens
- `__stop` - the checkbox that freezes all blinks (must come before `__sign`)
- `__sign` - the sign panel
- `__hazard` - striped header band
- `__blink` - any blinking span; modifiers `--new`, `--soft`, `--odd` change phase, easing or length
- `__inner`, `__frog`, `__pixel`, `__copy`, `__title` - header row with the pixel-art frog (one 8px span and a box-shadow grid)
- `__news` - what's-new list; blinking badges inside it get a bordered sticker look
- `__body` (`--small`) - copy
- `__label`, `__box` - the visible painted checkbox; the real input is visually hidden but focusable

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-sign-bg` | sign panel colour |
| `--ik-ink` | text and border colour |
| `--ik-hazard-a`, `--ik-hazard-b` | stripe colours |
| `--ik-blink-color` | default blinking colour |
| `--ik-blink-alt` | alternate blinking colour |
| `--ik-frog` | pixel frog colour |
| `--ik-period` | one full on/off cycle (keep at 1s or longer) |
| `--ik-size` | text size |

Slots: any text inside a `__blink` span, the site title, the body copy, the news items, the label.

## Behaviour
CSS keyframes drop opacity to 0 for the last third of each cycle (hard blink) or ease to 25% (soft blink). Ticking the checkbox (click the painted label, or Tab to it and press Space) sets `animation: none` on every blink. Nothing is stored.

## Accessibility
Cycle length defaults to 1.2 s, under three flashes per second, and users get a visible stop control. Reduced motion removes blinking entirely and marks the words with a wavy underline instead. Colours exceed 4.5:1.

## Remix ideas
- A pastel "NEW" sticker that pulses softly beside each diary entry.
- A terminal block cursor blink with a green phosphor panel.
- A haunted "do not enter" sign that blinks in dripping red.
