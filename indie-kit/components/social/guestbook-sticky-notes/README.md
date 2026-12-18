# Guestbook (sticky notes)
A cork board where visitors pin tilted, coloured sticky notes that stay in their browser.

## What it is
A guestbook where each entry is a little paper note with a push-pin, a random tilt and a colour the visitor picks. Newest notes land top-left.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-guestbook-sticky-notes` - root (the cork board and token holder)
- `__title` - heading
- `__form`, `__label`, `__input`, `__colours`, `__swatch`, `__btn` - the note-writing form
- `__board` - grid of notes
- `__note` - one note (`data-c` is its colour 0-3, `--ik-tilt` its angle)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font stack |
| `--ik-cork`, `--ik-cork-dark` | cork base and speckles |
| `--ik-frame` | wooden frame |
| `--ik-ink` | text colour |
| `--ik-note-0` to `--ik-note-3` | the four paper colours |
| `--ik-pin` | push-pin colour |

Slots: title, seed notes (each a `<li>` with `data-c` and a `--ik-tilt` style), `data-ik-max`.

## Behaviour
Submitting builds a note from plain text, gives it a random tilt, pins it at the top and saves the list in `localStorage` under `ik:guestbook-sticky-notes`. Hovering straightens a note. Reduced motion disables the slap-down animation and hover.

## Accessibility
Labels on every field, radio swatches are keyboard operable with a visible focus ring, note text is dark on light paper (well above 4.5:1).

## Remix ideas
- Holographic sticker sheet with glitter borders for a kawaii page.
- Black index cards with chalk text for a moody zine.
- Torn lined-paper scraps held with washi tape.
