# Bulletin board posts
A dial-up BBS style bulletin list: a pinned post, expandable posts and a form that really adds new ones.

## What it is
A community bulletin list in the style of a bulletin board system. Each post is a collapsed line (number, subject, author) that opens to show the message. A pinned post stays on top and a form lets visitors add their own.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bulletin-board-posts` - root and tokens
- `__head`, `__title`, `__sub`, `__count` - the header strip
- `__list` of `__post` items; each holds `details` with `summary` (`__tag`, `__subject`, `__by`) and `__body`
- `__form` with `__legend` and `__btn`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | the monospace font |
| `--ik-screen`, `--ik-text` | screen and text |
| `--ik-accent`, `--ik-pin`, `--ik-by` | heading, pin and author colours |
| `--ik-rule` | borders |
| `--ik-button-bg`, `--ik-button-text` | button |
| `--ik-field-bg` | form fields |

Slots: the board title, post list and pinned rules (`data-pinned="true"` on a post).

## Behaviour
Submitting the form builds a new post under the pinned one with the next number, and keeps the last 20 posts in `localStorage` under `ik:bulletin-board-posts`. Text is inserted with `textContent`, never as HTML. A real board would post to a server instead. Reduced motion removes the highlight blink.

## Accessibility
Posts use native `details`/`summary`, so Enter and Space work. All fields have visible labels, and focus rings are yellow on blue. No flashing.

## Remix ideas
- A cork-board with pinned paper notes and drawing pins.
- A cosy forum thread list with avatars and reply counts.
- An amber phosphor monochrome terminal with a blinking block cursor.
