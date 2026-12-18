# Essay-first personal column
A calm personal home page that opens on one essay, then walks down a single column: lately, recent writing, guides, neighbours and a guestbook.
## What it is
A whole-page starter template for someone who would rather greet visitors with writing than with a wall of widgets. Everything sits in one readable column, so it reads the same on a phone and a desk.
## Seen on
[sadgrl.online](https://sadgrl.online): borrowed the single-column, essay-first structure with a top nav, menu toggle and a guestbook link. All text and art are our own.
## Anatomy
1. `__nav`: logo, six links and a menu button on narrow screens (navbar-button-row, mobile-drawer-retro).
2. `__essay`: heading, byline, an inline-SVG windowsill (lantern, tulip, mug), paragraphs, closing line with guestbook link (blog-single-column).
3. `__now`: a "Lately" box of four short answers: reading, making, hearing, mood (status-box).
4. `__writing`: five recent posts, each with a date, a title and one line (blog-index-list).
5. `__guides`: three cards with small drawn icons for people making a first page (resource-cards).
6. `__links`: a wall of eight 88 by 31 buttons drawn in CSS, the last one the site's own (button-wall).
7. `__guestbook`: two pinned notes and a form that adds yours to the top (guestbook-classic).
8. `__footer`: one quiet line and a link back to the top.
## Customise
| Token | What it sets |
|---|---|
| `--ik-page-bg` | page background |
| `--ik-surface` | nav bar, cards, fields, footer |
| `--ik-text` | body text |
| `--ik-muted` | byline, menu, dates, captions, footer |
| `--ik-accent` | links, current page, sign button |
| `--ik-leaf` | heading leaf marks, lately labels |
| `--ik-border` | rules and outlines |
| `--ik-radius` | corner rounding |
| `--ik-heading-font` | headings |
| `--ik-body-font` | body |
| `--ik-size` | base size |

Slots: logo, menu links, essay title, byline, drawing, paragraphs, closing line, lately answers, post list, guide cards, neighbour buttons, guestbook notes, footer. The buttons take their colours from their place in the list (`li:nth-child`), so reorder or recolour them there.
## Behaviour
Below 40rem the links hide behind a menu button; the script toggles `--open` and `aria-expanded`, and closes the menu on Escape or when a link is chosen. Signing the guestbook adds the note to the top of the list (six at most) and says so in the status line; an empty note is refused with a hint. Nothing is stored, so notes last until reload. Nothing animates, so reduced motion changes nothing (prefers-reduced-motion needs no handling).
## Accessibility
Real button with aria-expanded and aria-controls, visible focus on links, buttons and fields, current page marked, sections labelled by their headings, labelled drawing, labelled form fields, polite status line.
## Remix ideas
- Pink and black scene-kid skin with a pixel rose.
- Dark mode with a starry header strip.
- Notebook paper with a handwritten-style heading font.
