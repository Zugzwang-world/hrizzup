# Categorised link directory
A portal-style web directory with categories, annotated links, new badges and a live filter box.

## What it is
The old-web "yellow pages": your favourite sites sorted into headed categories, each link with a short note, plus a filter that narrows them as you type.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [axayacatl.neocities.org](https://axayacatl.neocities.org/realms) - Long vertical list where every section heading is a link to a sub-page under a realms path, with a one-paragraph blurb beneath; some entries open PDFs or a JPG.
- [kopawz.neocities.org](https://kopawz.neocities.org/) - About 14 icon-labelled links with named rooms: Creative Cove, Trivia Center, Review Corner, Tune Cave, Button Hoard, Stamp Hoard.
- [webforests.neocities.org](https://webforests.neocities.org/home) - Sections INFO, ART, HOBBIES, FOR YOU and MY OTHER SITES, each a list with small indent-icon bullets and thumbnails.
- [3599.neocities.org](https://3599.neocities.org/) - Link collection section and menu list titled like a restaurant menu.
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/) - Two bold lowercase labelled bullet lists: internal sections (archive, sitemap, drawings, writings, letters, dreams, diary) and a second list of off-site…
- [aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org/) - Short outgoing-links list and a credits list for image and texture sources.

## Anatomy
- `.ik-link-directory-categorized` - root and tokens
- `__head`, `__title`, `__search`, `__input` - title bar with filter
- `__grid` - responsive columns of `__cat` blocks
- `__cathead` and `__links` - category heading and its list; `__note`, `__new` inside items
- `__empty`, `__foot` - no-match message and footer

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-bg`, `--ik-text` | page and text |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-head-bg`, `--ik-head-text` | title bar |
| `--ik-cat-bg`, `--ik-border` | category strips and frame |
| `--ik-note`, `--ik-new` | notes and new badge |

Slots: categories, links, notes, counts.

## Behaviour
Typing in the filter hides links that don't match and categories left empty; clearing it brings everything back. Nothing is stored.

## Accessibility
Labelled search field, real lists and links, visible focus. The form's submit is disabled so Enter does nothing surprising.

## Remix ideas
- A terminal bookmarks file with tree-style branches.
- Kawaii sticker tabs, one pastel per category.
- A one-column sidebar version with collapsible categories.
