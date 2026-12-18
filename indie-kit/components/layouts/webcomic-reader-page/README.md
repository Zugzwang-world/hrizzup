# Webcomic reader page
Webcomic homepage: banner and site nav, first/prev/next/latest pager, the comic page, author blurb and a comment box.

## What it is
The standard layout of a self-published webcomic: logo banner, site links, a pager above the comic, the comic itself in a bordered frame, and beside it the author's note and comments for that page. Three sample pages are drawn in inline SVG.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [knifebeetle.neocities.org](https://knifebeetle.neocities.org/) - Genre label, title, byline, premise paragraph used as a comic listing card.
- [wayrift.com](https://wayrift.com/) - Starred 'newest comic, click to read' callout on top.

## Anatomy
- `.ik-webcomic-reader-page` - root and tokens; `data-ik-page` is the starting page
- `__header`, `__logo`, `__tag`, `__site` - banner and site nav
- `__pager` - first, prev, jump select, next, latest (`data-go` attributes); `__jump` is the select label
- `__stage` and `__comic` - frame and the page art (`data-page` number each)
- `__blurb` - author's note per page
- `__comments`, `__list`, `__count`, `__form` - comments for the current page and the post form
- `__footer` - credits

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | interface and logo fonts |
| `--ik-bg`, `--ik-card`, `--ik-line` | page, cards, dividers |
| `--ik-ink` | text and outlines |
| `--ik-bar`, `--ik-bar-text` | nav and footer bars |
| `--ik-accent` | banner and commenter names |

Slots: replace each `svg.__comic` with your art (or an `img`), add matching `__blurb` articles and `<option>`s, all with the same `data-page` number.

## Behaviour
The script shows the page matching the current number, hides others' blurbs and comments, disables pager buttons at the ends and updates the count. Left and Right arrow keys turn pages (not while typing). Posting a comment adds it to the current page; it is kept only until reload. Reduced motion removes the page-turn fade.

## Accessibility
All controls are native buttons, a select and form fields with visible focus. Each comic page has a text description in `aria-label`. Comment text is inserted as plain text.

## Remix ideas
- A manga-style right-to-left reader with screentone borders and a vertical scroll mode.
- A newspaper-funnies layout in sepia with a "strip of the day" and a crossword sidebar.
- A glossy neon cyberpunk reader with a dark theme and a glowing page counter.
