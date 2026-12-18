# Plain HTML learning diary
A beginner's home page that shows off every basic HTML tag as a chatty learning diary.
## What it is
A whole-page starter template: one plain white column where each of eleven sections is a tag demo introduced by an informal italic lead-in line (text tags, lists, a table, punctuation art, a quote, a glossary, fold-outs), ending with joke badge buttons.
## Seen on
[calzonie.neocities.org](https://calzonie.neocities.org): borrowed the single stacked column of tag demos with lead-in lines and the earnest beginner mood. All text is our own.
## Anatomy
1. `__greetings`: stretched-letter greetings in several languages and a two-line hello (decorated-unicode-headings).
2. `__lesson`: bold, italic, underline, sub, sup, ins, del, mark, small, code and kbd demos (html-tag-showcase).
3. `__lists`: an unordered list with a nested list, and an ordered list (html-tag-showcase).
4. `__table`: a captioned six-row learning-log table with a footer row (html-tag-showcase).
5. `__ascii`: a frog drawn with punctuation in a `pre` (html-tag-showcase).
6. `__quote`: a blockquote with a cite, an inline `q` and an `abbr` (html-tag-showcase).
7. `__glossary`: a definition list of words looked up (html-tag-showcase).
8. `__secrets`: three native `details` fold-outs (html-tag-showcase).
9. `__links`: links and an `hr` demo (html-tag-showcase).
10. `__todo`: what to learn next, with struck-out done items (html-tag-showcase).
11. `__buttons`: "best viewed with eyes" joke badge, made-by and powered-by badges, a typed visitor count (badge-best-viewed, site-badges-made-with).
## Customise
| Token | What it sets |
|---|---|
| `--ik-page-bg` | page background |
| `--ik-text` | body text |
| `--ik-link` | links |
| `--ik-accent` | title and lead-in lines |
| `--ik-mark` | highlight and badge |
| `--ik-border` | bevels |
| `--ik-heading-font` | headings |
| `--ik-body-font` | body |
| `--ik-mono-font` | code and badges |
| `--ik-size` | base size |

Slots: greetings, each lesson's lead-in and demo, list items, table rows, the punctuation drawing, quote, glossary terms, fold-out questions, links, to-do list, badges.
## Behaviour
No script and no motion; it is pure HTML and CSS. The three fold-outs in `__secrets` are native `details` elements, so they open and close on click, Enter or Space.
## Accessibility
Semantic tags, a captioned table with column headers, keyboard-operable `details` fold-outs, an `aria-label` on the punctuation frog, real links with a visible focus outline.
## Remix ideas
- Lined notebook paper background with a red margin line and handwriting-style font.
- Dark terminal skin: green text on black, every tag name shown in brackets.
- Pastel sticker diary with each lesson in its own taped-on card.
