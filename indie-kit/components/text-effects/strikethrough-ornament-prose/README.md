# Strikethrough ornament prose
Headings and key words in a paper-and-ink page ornamented with combining marks: struck, waved, crossed or arched, switchable.

## What it is
Unicode combining characters attach to the letter before them, so a long-stroke mark after every letter reads as a line through the word, and other marks give wavy, crossed or arched lettering. This page uses them as ornament on titles, subheadings and chosen phrases in a field-notes layout, and lets the visitor switch the ink.

## Seen on
- [axayacatl.neocities.org](https://axayacatl.neocities.org/realms) - headings and paragraphs decorated with combining marks and strikethrough characters. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-strikethrough-ornament-prose` - root, `data-ik-style`
- `__picker`, `__pick` - the style buttons
- `__title`, `__kicker`, `__sub`, `__para` - the page text
- `[data-ik-mark]` - any element whose text is ornamented
- `__marked`, `__sr` - decorated copy and its clean hidden twin (made by the script)

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and text colours |
| `--ik-ornament` | colour of ornamented words and headings |
| `--ik-rule` | borders |
| `--ik-font`, `--ik-head-font`, `--ik-size` | typography |

Slots: wrap any phrase in `<span data-ik-mark>`. Add a style by adding a mark to the `MARKS` table in script.js.

## Behaviour
The script adds the chosen combining character after every non-space letter of each marked phrase and swaps it on click. Nothing is stored and nothing moves.

## Accessibility
Screen readers get the plain phrase; decorated text is hidden from them. Buttons expose `aria-pressed`. Ornament colour has strong contrast on the paper.

## Remix ideas
- Dark vellum with gold ornament, for a fantasy wiki.
- Strike out words and show a corrected word beside them, like a crossed-out diary.
- Use dotted marks for a "keyboard-smashed" lofi caption style.
