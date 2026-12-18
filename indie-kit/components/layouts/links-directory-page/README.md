# Links directory page
A categorised web-directory page: boxed link lists with descriptions and NEW/COOL tags, a live search, and a shelf of 88x31 link-back buttons.

## What it is
The classic "my favourite sites" page, done as a library: a teal header with a search field, a multi-column flow of category boxes (each with its link count), and a "Link to me!" panel of CSS-drawn buttons. Typing in the search box filters entries and hides empty categories.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-links-directory-page` - root and page shell
- `__head`, `__title`, `__sub`, `__search`, `__q`
- `__cols` - CSS-columns flow of `__cat` boxes, each with an `h2`, and a `ul` of links with descriptions and `__tag` (`--hot`)
- `__none` - the "no matches" line
- `__buttons`, `__btnrow`, `__btn--a` to `--e` - 88x31 buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-bg` | page colour |
| `--ik-ink` | text |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-box`, `--ik-box-edge` | category box fill and border |
| `--ik-head-bg`, `--ik-head-ink` | header and category-title colours |
| `--ik-tag` | accent for markers and the NEW tag |

Slots: title, intro line, categories, links with notes, tags, buttons.

## Behaviour
The search compares the lowercase text of each entry (and its category title) with what is typed; non-matching entries and empty categories are hidden, and a message appears when nothing matches. Nothing is stored or animated.

## Accessibility
The search field has a visible label and `role="search"`; links show focus and visited colours differ from unvisited. The page flows in as many columns as fit and drops to one at 320px.

## Remix ideas
- A zine-style photocopy look with cut-and-paste headings.
- A dark terminal bookmark manager with keyboard filtering.
- A cosy shop-window version with each category as a shelf.
