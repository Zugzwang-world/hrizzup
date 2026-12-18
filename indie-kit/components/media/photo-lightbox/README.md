# Photo lightbox
A grid of sticker-framed thumbnails that open into a big viewer with captions, arrows and Escape to close.

## What it is
An exercise-book style photo album. Eight drawn pictures sit in a grid; picking one opens a dark viewer over the album with the picture enlarged, a numbered caption and previous/next buttons.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [philia995.neocities.org](https://philia995.neocities.org/) - Four recent-photo thumbnails with a see-more link.

## Anatomy
- `.ik-photo-lightbox` - root, holds tokens
- `__title`, `__sub` - heading and hint
- `__grid` > `__thumb` - one button per picture, holding an SVG; `data-caption` is the long caption
- `__box` - the viewer (`role="dialog"`), with `__close`, two `__nav` buttons, `__fig`, `__big` and `__cap`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg` | album page colour |
| `--ik-ink` | text colour |
| `--ik-accent` | highlight stripe and button shadow |
| `--ik-border` | outlines and hard shadows |
| `--ik-shade` | colour behind the enlarged picture |
| `--ik-cols`, `--ik-gap` | grid columns and gap |
| `--ik-width` | maximum width |

Slots: the SVGs (use `<img>` if you like; the script clones whatever `svg` or you can adapt it), captions, title.

## Behaviour
Click or press Enter on a thumbnail to open. Left and right arrows move, Escape or the backdrop closes, Tab stays inside the viewer, and focus returns to the thumbnail you opened. Nothing is stored. The only motion is a quick fade, removed for reduced motion.

## Accessibility
Thumbnails are real buttons; the viewer is a modal dialog with a trapped Tab order and labelled buttons; each picture has a text description and a caption.

## Remix ideas
- A glossy 2000s album with reflections under each thumbnail.
- A museum catalogue with plate numbers and a dark gallery wall.
- A terminal-style contact sheet with ASCII-bordered thumbnails.
