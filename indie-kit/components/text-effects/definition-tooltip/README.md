# Definition tooltip
Dotted-underline terms that pop a small note on hover, keyboard focus or tap, kept inside the window.

## What it is
Inline glossary notes. A term is a button with a dotted line; its note is a tooltip that appears above (or below, if there is no room) and slides sideways to stay on screen. The demo is a grandmother's sourdough recipe card with six terms and a counter of notes read.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-definition-tooltip` - root, holds tokens
- `__def` - wrapper for one term and its note; gets `data-ik-open` when pinned and `data-ik-side` (`top` or `bottom`)
- `__term` - the dotted button, with `aria-describedby` pointing at the note
- `__tip` (`role="tooltip"`) and `__bubble` - the note; `__tip` carries a hover bridge so the pointer can move onto it
- `__count` - optional live counter; `__hint`, `__head`, `__p`, `__sign` - the card around it

## Customise
| Token | Controls |
|---|---|
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-sage`, `--ik-sage-dark` | borders and headings |
| `--ik-term` | term colour and dotted line |
| `--ik-tip-bg`, `--ik-tip-ink` | note background and text |
| `--ik-font-body`, `--ik-font-head` | fonts |
| `--ik-time` | fade time |

Slots: each term word and its note text; give each note a unique `id` and match it in the term's `aria-describedby`.

## Behaviour
Hover or keyboard focus shows a note. Clicking or tapping pins it open and closes any other; clicking elsewhere or pressing Escape closes them. On show, the script measures the note and writes `--ik-shift` and `data-ik-side` so it never leaves the window. It counts which notes have been opened. Nothing is stored. With reduced motion notes appear without sliding.

## Accessibility
Terms are real buttons; notes use `role="tooltip"` and `aria-describedby`, appear on focus as well as hover, stay open while the pointer is over them, and Escape dismisses. The counter is a polite live region.

## Remix ideas
- A pixel speech bubble with a blinking arrow for a game-guide page.
- Marginal footnotes in a museum-label style that unfold beside the term.
- Language-learning text where each word's note carries a pronunciation guide.
