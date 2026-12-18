# Paper link hub (single column)
A plain, text-heavy home page: one paper column with a pinned note, headed link lists, bar-separated neighbour rows and a button wall.

## What it is
A whole home page for someone whose site is mostly a well-kept pile of links: guides, shrines, blog posts, tools and friends. It reads like a typed sheet of paper, top to bottom, with no sidebar and nothing clever in the way. The demo site is "the paperclip drawer", kept by an invented librarian called pim; every word and name on it is made up, so swap them for your own.

## Seen on
[badgraph1csghost.neocities.org](https://badgraph1csghost.neocities.org): borrowed the structure and the mood, a utilitarian stacked column of headed link lists with a pinned note on top, neighbours as bar-separated rows and site buttons near the footer. Ours is an original rebuild: different name, text, colours and art.

## Anatomy
Sections in page order, each self-contained inside the root `.ik-paper-link-hub-column`:

| Section | Class | Kit pattern |
|---|---|---|
| Masthead with paperclip, title, tagline and rubber stamp | `__header` (`__clip`, `__masthead`, `__title`, `__tagline`, `__stamp`) | site-title banner |
| Manifesto line and fact chips | `__notice` (`__lede`, `__mark`, `__facts`) | status / intro note |
| Pinned note | `__pinned` (`__pinned-meta`, `__pinned-title`, `__pinned-more`) | pinned-post |
| The links, with a filter box | `__directory` (`__filter`, `__group`, `__group-title`, `__list`, `__link`, `__note`, `__date`, `__empty`) | link-directory-categorized |
| Neighbours | `__neighbours` (`__row` x3) | neighbours-affiliates-list |
| Site buttons and link-back code | `__buttons` (`__wall`, `__button--ink/paper/accent/link/highlight/muted/mine`, `__linkback`, `__code`, `__copy`) | button-wall-88x31 |
| Footer | `__footer` | footer with last-updated line |

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page background and light button face |
| `--ik-ink` | main text and dark button face |
| `--ik-muted` | side notes, dates, quiet details |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-rule` | borders and dashed section rules |
| `--ik-accent` | stamp, pin, bullets, heading marks |
| `--ik-highlight` | highlighter, pinned note, link hover |
| `--ik-font-body`, `--ik-font-head`, `--ik-font-button` | body, typewriter and button fonts |
| `--ik-measure` | widest the column grows |
| `--ik-gap` | space between sections |

Slots: the title, tagline and stamp; the manifesto and its four fact chips; the pinned note; the five list headings and their links (a link may carry a `__note` or a `__date`); the three neighbour rows; the twelve buttons (two short lines each); the link-back code; the footer dates and links. Remove any whole section and the rest still stands.

## Behaviour
The script does two small things. The "rummage" box hides links that do not contain what you typed, hides a list when it is empty, and says how many are left. "Copy the code" selects the link-back code and copies it, then says so for a couple of seconds. Nothing is stored and nothing is fetched. Without the script the page is still a complete list of links. Reduced motion removes the little nudge on the buttons.

## Accessibility
One `h1`, section `h2`s and list `h3`s, real lists and links in reading order. The filter count and the copy message are polite live regions. Every control works from the keyboard and shows a thick focus outline. Text is dark ink on cream, well above 4.5:1, including inside the buttons.

## Remix ideas
- Night shift: charcoal paper, amber ink and green links, like a terminal print-out pinned to a corkboard.
- Seed catalogue: sage and cream with a serif heading font, a drawn sprout instead of the paperclip, lists renamed to beds and rows.
- Zine cut-up: black and white photocopy look, headings as ransom-note labels, the pinned note taped on at a jauntier angle.
