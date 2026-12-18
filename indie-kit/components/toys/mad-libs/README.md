# Mad libs
A fill-in-the-blanks story maker on notebook paper.

## What it is
A teal word pad asks for eight words (a verb, an adjective, a silly sound...) and a lined notebook page shows the story with your words highlighted as you type. Three stories are built in; "Surprise me" fills every blank, "Another story" turns the page, and "Clear" empties the pad.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-mad-libs` - root and tokens
- `__form`: `__heading`, `__lead`, `__fields` (generated `__field`, `__label`, `__input`), `__buttons` with `__btn`
- `__page`: `__count`, `__title`, `__story` (with `mark` words and `__blank` placeholders)

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line`, `--ik-margin` | the notebook page |
| `--ik-ink` | text and outlines |
| `--ik-marker` | highlighter behind your words |
| `--ik-pad`, `--ik-pad-dark` | the word pad |
| `--ik-field` | input background |
| `--ik-font` | handwriting font |

Slots: the `STORIES` array at the top of `script.js`. Each story has a `title`, eight `blanks` (label plus a few Surprise-me words) and `text` using `{0}` to `{7}`.

## Behaviour
Typing re-renders the story from the template, wrapping each filled word in `mark`. The demo opens already filled so it reads as a story. The index of the story you last chose is saved in `localStorage` as `ik:mad-libs`; your words are not stored. New words flash briefly unless reduced motion is set.

## Accessibility
Labelled text inputs, a form that ignores Enter-submit, a status count and a story region that is not re-announced on each keystroke. Ink on paper contrast is high.

## Remix ideas
- A spooky haunted-house version on aged parchment with a wax-seal button.
- A cute sticker-book layout with fields as speech bubbles.
- A newspaper front page where the headline and article fill in as you type.
