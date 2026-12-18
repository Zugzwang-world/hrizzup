# Blog post list with tags
A terminal-window list of blog posts with dates, excerpts and #tags, plus tag buttons that filter the list.

## What it is
The archive page of a personal blog. Posts sit in an ordered list, newest first, each with a date, a linked title, a short excerpt and its tags. Buttons above the list show only the posts with a chosen tag.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [aywren.com](https://aywren.com/) - Vertical list of dated posts, each with title and short excerpt.
- [bungles.net](https://bungles.net/) - Recent list of eight dated posts.
- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Four dated entries with flower bullets and view-more links.
- [daliwali.neocities.org](https://daliwali.neocities.org/) - Journal as a list of year links from 2009 to the present.
- [dimden.neocities.org](https://dimden.neocities.org/) - Ten dated posts with titles.
- [linwood.neocities.org](https://linwood.neocities.org/) - Latest blog post card with title, date, excerpt and read-more link.

## Anatomy
- `.ik-blog-post-list` - root, tokens
- `__bar` - fake window title bar
- `__title` with a blinking `__cursor`
- `__filters` - one button per tag (`data-tag`), plus `all`
- `__count` - status line ("3 of 5 posts tagged #code")
- `__posts` / `__post` - each `li` has `data-tags="code life"`, a `time`, an `h3` link, an excerpt and `__tags`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-text`, `--ik-dim` | background, text, quieter text |
| `--ik-accent` | title and link underline |
| `--ik-tag` | tags and filter buttons |
| `--ik-border`, `--ik-bar-bg` | frame and title bar |

Slots: add a post by copying an `li` and listing its tags in `data-tags`; add a filter button with the same tag in `data-tag`.

## Behaviour
Choosing a tag hides posts without it (using the `hidden` attribute) and updates the count. "all" shows everything. Nothing is stored; a real blog could read the tag from the address instead.

## Accessibility
Buttons are real buttons with `aria-pressed`; the count is announced; links have a visible focus outline; the blinking cursor is decorative and stops with reduced motion.

## Remix ideas
- A newspaper archive with serif headlines and tags as small caps.
- A cosy handwritten table of contents with page numbers and doodled bullets.
- A pastel card grid where each post is a sticker with its tag colour-coded.
