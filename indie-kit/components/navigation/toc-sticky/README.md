# Sticky table of contents
A taped-on zine contents card that stays put beside a long article and highlights the section you are reading, with a progress bar.

## What it is
A "scrollspy" contents list. As the article scrolls, the entry for the section on screen is highlighted with a marker-pen yellow and an arrow, and a little bar fills as you read. Clicking an entry glides to its section.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-toc-sticky` - root, grid of side and body; reads `data-ik-offset`
- `__side` and `__nav` - the sticky contents card (`__heading`, `__list`, `__link`)
- `__progress` and `__bar` - reading progress, driven by `--ik-progress`
- `__body` - the scrolling article, with `__title` and `__section` blocks whose ids match the links

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | paper and ink |
| `--ik-accent` | numbers, arrow, progress |
| `--ik-highlight` | current entry |
| `--ik-rule` | borders and hard shadow |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-scroll-time` | highlight transition |

Slots: contents entries (each `href="#id"` must match a section id inside the root), article text, `data-ik-offset`.

## Behaviour
The script listens to scrolling of `__body` (once per frame), finds the last section whose top has passed the offset, marks its link `aria-current="location"` and updates the progress bar. Clicking a link scrolls the article, not the page. Nothing is stored. To use it with a whole page, make the body the page scroller and swap the scroll target for `window`. Reduced motion jumps instead of gliding.

## Accessibility
A `nav` with a label, ordered list, real links. The article is focusable (`tabindex="0"`) so the keyboard can scroll it. Current state is `aria-current`, not colour alone (bold plus arrow). On narrow screens the list turns into wrapped chips above the article.

## Remix ideas
- A school-exercise-book look: lined paper, blue biro numbers, a red teacher's tick for the current section.
- A terminal "man page" outline with a block cursor that jumps to the active heading.
- A cottagecore recipe card where steps are ticked off with pressed flowers as you scroll.
