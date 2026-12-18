# Self-check content note
A soft paw-tag content note whose lines tick themselves off: it checks that scripts run and how wide the screen is before you go in.

## What it is
The entrance-page warning card, made a little smarter. Instead of only telling visitors "needs scripts" and "best on a big screen", each line checks itself and writes its answer underneath: a tick when all is well, a gentle wavy mark when it is not. Lines with nothing to check (like "cheeky jokes ahead") just keep their exclamation mark.

## Seen on
- [mishamallow.neocities.org](https://mishamallow.neocities.org) - on the entrance page, below the logo picture: a short content note about needing JavaScript, being best on desktop and holding cheeky jokes. Our version is original code, art and text.

## Anatomy
- `.ik-self-check-content-note` - root card, holds the tokens and `data-ik-wide`
- `__paw` - the wiggling paw-print tag (inline SVG)
- `__title` - the heading
- `__item` - one note line; `data-ik-check="js"`, `"wide"` or `"none"`
- `__mark`, `__text`, `__result` - the status mark, the line and the check's answer
- `__foot` - the sign-off line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the note |
| `--ik-note-bg`, `--ik-note-ink` | card and text colours |
| `--ik-note-edge` | dashed stitch, tag hole and paw |
| `--ik-ok`, `--ik-hmm` | colours for a passed check and one that needs a look |
| `--ik-radius` | corner roundness |

Slots: the heading, the note lines (each with `data-ik-check`), and `data-ik-wide` (the width in pixels that counts as a big screen, default 900).

## Behaviour
Without scripts the script line already says scripts look off, so the note is honest in either state. With scripts it ticks that line, measures the window and re-checks on resize. Results are written as text, so colour is never the only signal; the marks are hidden from screen readers. The paw's wiggle stops under reduced motion.

## Accessibility
A real `aside` with a labelled heading and a plain list. Each check writes its result into the line as words, so nothing relies on colour; the status marks and the paw are hidden from screen readers; text wraps at any width; the wiggle stops with `prefers-reduced-motion`.

## Remix ideas
- Add a `data-ik-check="cookies"` line that tests whether storage is allowed.
- Swap the paw for a bone, a leaf or a star to fit your own mascot.
- Hide the site's enter button until every check is ticked.
