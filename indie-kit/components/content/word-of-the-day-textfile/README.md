# Today's word from a text file
A plain-text editor window showing one word and its meaning, read from a plain list the owner edits, with yesterday and tomorrow buttons.

## What it is
A tiny daily message: the page picks one line of a plain list by the day number, so the owner only edits a list of words, never the page.

## Seen on
[3599.neocities.org](https://3599.neocities.org/): a "today's one word" message read from a text file the owner edits. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-word-of-the-day-textfile` - root
- `__bar`, `__menu` - title bar and menu strip
- `__source` - hidden `<pre>` with one `word | meaning` per line (the "text file")
- `__paper`, `__word`, `__mean`, `__line`, `__caret` - the text area
- `__tools`, `__btn`, `__status` - day buttons and status line

## Customise
| Token | Controls |
|---|---|
| `--ik-chrome`, `--ik-chrome-light`, `--ik-chrome-dark` | window bevel |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-paper`, `--ik-ink`, `--ik-word-color` | text area colours |
| `--ik-font`, `--ik-ui` | fonts |
| `--ik-blink` | caret period |

Slots: the lines inside `__source`.

## Behaviour
The script reads the list, picks a line from the day count (so it changes at midnight), and offers yesterday, today and tomorrow. To use a real file, replace the list read with a `fetch` of your own text file. Nothing is stored. Reduced motion stops the caret blink.

## Accessibility
The word is in an `aria-live="polite"` heading; controls are buttons with visible focus. Text contrast is high.

## Remix ideas
- A green phosphor terminal printing the word with a typewriter delay.
- A torn calendar page that flips over each day.
- A fortune-cookie slip with lucky numbers under the word.
