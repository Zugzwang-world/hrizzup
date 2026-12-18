# Open book spread
A two-page open book with stacked page edges and a gutter, with turn buttons that swap whole spreads.

## What it is
A whole site shell shaped like an open book: a cover peeking out, page edges stacked down both sides and a shaded gutter. Each spread holds a left and right page. Three spreads are included: title and contents, about and recent pages, links and a note.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-open-book-spread` - page shell and tokens
- `__book` - the cover and frame
- `__spread` - one left+right pair; only one is visible
- `__page`, `__page--left`, `__page--right` - single pages
- `__nav`, `__btn`, `__count` - the turn buttons and counter

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page or paper colour |
| `--ik-paper-shade` | page-edge shading |
| `--ik-ink` | main text colour |
| `--ik-accent` | accent colour for headings and links |
| `--ik-cover` | book cover colour |
| `--ik-cover-edge` | cover edge and button shadow |
| `--ik-font-body` | body font stack |
| `--ik-font-head` | heading font stack |
| `--ik-flip-time` | page-turn duration |

Slots: book title; page contents for each spread; folio numbers.

## Behaviour
The script shows one spread at a time, restarts the flip animation on the right page, updates the counter, and disables the buttons at either end. Contents links with `data-ik-go` jump to a spread. Left and right arrow keys also turn pages. Nothing is stored. Reduced motion shows the new spread instantly.

## Accessibility
Real buttons turn the pages and arrow keys work inside the book; the page counter is a live region; reduced motion removes the page-flip animation.

## Remix ideas
- Make it a children's picture book with big rounded type and a bright cover.
- Turn it into a grimoire with black pages, gold ink and torn edges.
- Make it a recipe book with a ribbon bookmark and stained pages.
