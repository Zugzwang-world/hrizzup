# Welcome note with latest teasers
A plain, notebook-ruled personal homepage: a welcome note, a flashing-pictures warning, a "current status" line, and teaser cards for the latest blog post and latest art.

## What it is
A starter home page for a small personal site that mostly points elsewhere. The front room has a friendly intro, one honest warning about two other pages, a status slot you can change, and two teasers that make the visitor want to go and read or look. Juniper, the S.S. Splinter and all the pictures are invented.

## Seen on
[linwood.neocities.org](https://linwood.neocities.org) - borrows the shape of a welcome heading with a "what's going on here?" subheading, a content warning for specific flashing pages, a "current status" slot and teaser cards for the newest post and newest art. Original text and artwork.

## Anatomy
1. `__welcome` - heading, subheading, intro, page links (pattern `about-me-card`)
2. `__warning` - flashing-images notice with an acknowledge button (pattern `notice-warning-boxes`)
3. `__now` - current status line, editable (pattern `now-page-block`)
4. `__post` - latest blog post card with read more (pattern `blog-post-list`)
5. `__art` - three thumbnails and a gallery link (pattern `gallery-page`)
6. `__footer` - last-updated line

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | notebook paper |
| `--ik-surface` | card background |
| `--ik-text` | ink and outlines |
| `--ik-accent` | terracotta: heading, active links |
| `--ik-accent-2` | teal: tags, pressed buttons |
| `--ik-highlight` | yellow: buttons and glow |
| `--ik-link` | link colour |
| `--ik-border` | outlines and shadows |
| `--ik-heading-font`, `--ik-font` | font stacks |

Slots: intro text, warning text, status default, post title/date/excerpt, the three SVG thumbnails and their captions (`CAPTIONS` in script.js).

## Behaviour
The status is saved in `localStorage` (`ik:welcome-note-latest-teasers:status`). The acknowledge button toggles a thank-you line. Read more expands the post excerpt in place. Selecting a thumbnail highlights it and changes the caption. The only animation is a small lift on thumbnails, removed under reduced motion.

## Accessibility
Toggles use `aria-pressed` and `aria-expanded`; the caption is a polite live region; the input has a label; every control is a real button, link or input.

## Remix ideas
- Dark "after midnight" version with lamp-yellow ink on deep teal.
- Replace the art teasers with a recipe card and a book-of-the-month.
- Add a third teaser row for a latest game or music release.
