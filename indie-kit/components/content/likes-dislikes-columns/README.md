# Likes and dislikes columns
Two columns of likes and dislikes written on taped-up lined notebook paper, with ticks and crosses.

## What it is
The "things I like / things I don't" list every personal page has. Here it is a page torn from a school notebook: ruled lines, a pink margin, two strips of tape and a slight tilt. Every line sits on a ruled line.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [angelogistics.neocities.org](https://angelogistics.neocities.org/) - Five sparkle-bulleted self-description lines.

## Anatomy
- `.ik-likes-dislikes-columns` - root, the paper and tokens
- `__title`, `__note` - heading and aside
- `__cols` - wrapping flex row of two `__col` blocks (`--like`, `--dislike`)
- `__head` - column heading; `__list` - the items, each with a CSS tick or cross
- `__foot` - closing line with a link

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting stack |
| `--ik-paper`, `--ik-line`, `--ik-margin` | paper, ruled lines, margin |
| `--ik-ink` | text |
| `--ik-like`, `--ik-dislike` | the two column colours |
| `--ik-tape` | tape strips |

Slots: edit the list items. Keep the line height at 28px so text sits on the ruled lines.

## Behaviour
No script. Columns wrap to one on narrow screens.

## Accessibility
Real headings and lists. Marks are drawn in CSS so they are not read out; the column headings carry the meaning. Colours pass 4.5:1 on the paper.

## Remix ideas
- A chalkboard version with white chalk text and a smudged eraser band.
- Sticky notes in two colours, each item on its own slightly rotated square.
- A neon sign look: glowing green "YES" and red "NOPE" columns on brick.
