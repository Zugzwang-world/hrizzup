# HTML tag study diary
A lined-notebook learning diary that shows off inline text tags, lists and a table.

## What it is
A student's diary page written with the full set of small formatting elements: bold, italic, subscript, superscript, inserted and deleted text, highlighted text, ordered and unordered lists, and a scored table. A toggle reveals a label by each tag.

## Seen on
- [calzonie.neocities.org](https://calzonie.neocities.org/): a learning diary that shows bold, italic, sub, sup, ins, del and mark text, lists and a table. Ours is an original rebuild of the idea with our own text and design.

## Anatomy
- `.ik-html-tag-study-diary` - root, a ruled notebook page
- `__head`, `__title`, `__date`, `__peek` - heading row and the tag toggle
- `__cols`, `__page` - two note pages side by side
- `__table` - the quiz table
- `__note` - closing note
- `.ik-html-tag-study-diary--peek` - added by the script when tags are shown

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-paper`, `--ik-line`, `--ik-margin` | paper, ruled lines, margin rule |
| `--ik-ink` | text |
| `--ik-mark`, `--ik-ins`, `--ik-del` | highlight, inserted and deleted text |
| `--ik-tag` | tag labels and toggle |

Slots: title, week line, the notes and the table rows. Keep the line height at 30px so text sits on the ruled lines.

## Behaviour
The toggle adds or removes the `--peek` class; CSS draws the small tag labels. Nothing is stored.

## Accessibility
Native elements carry the meaning. The toggle has `aria-pressed`. Colours differ in more than hue (underline styles).

## Remix ideas
- A green chalkboard version for a coding class diary.
- A graph-paper lab notebook with a dark theme.
- A scrapbook with washi tape holding each page.
