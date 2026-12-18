# Masonry gallery
A pinned-photo wall in staggered columns, with tag filters and a keyboard-friendly viewer.

## What it is
Snapshots of different heights packed into columns like prints on a corkboard, each slightly tilted. Filter chips narrow the wall; clicking a picture opens a viewer with previous and next. All pictures are painted with CSS gradients, so no image files exist.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [substack.net](https://substack.net/) - Dense wrapping grid of ~80 uncaptioned thumbnails, each linking to a separate work or project folder.
- [zhongvie.neocities.org](https://zhongvie.neocities.org/) - Masonry grid with lightbox shown as a test section.

## Anatomy
- `.ik-masonry-gallery` - root, tokens
- `__head`, `__title`, `__filters` with `__chip` buttons (`data-ik-filter`)
- `__grid` - CSS columns; `__tile` figures with `data-ik-tag`
- `__open` - the button inside each tile; `__pic` plus a kind class (`__pic--cat`) and a height class (`__h1`, `__h2`, `__h3`)
- `__light` - the viewer: `__nav`, `__big` (`__bigpic`, `__cap`), `__close`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink`, `--ik-paper`, `--ik-board` | text, print paper, board colour |
| `--ik-accent` | active chip and close button |
| `--ik-gap` | space between prints |
| `--ik-cols` | number of columns (it drops at narrow widths) |
| `--ik-tilt` | how crooked the prints sit |
| `--ik-shade` | shadow colour |

Slots: tiles, captions, tags. Replace a painted `__pic` with an `img` of the same class for real photos.

## Behaviour
Chips hide tiles by tag. The viewer shows the visible tiles only, with arrow keys, Escape, and Tab kept inside it; closing returns focus to the tile you opened. Nothing is stored. With reduced motion the hover wobble transition is removed.

## Accessibility
Every tile is a real button with a visible caption. The viewer is a modal dialog with labelled buttons and a focus trap. Chips use `aria-pressed`.

## Remix ideas
- A dark film-negative strip look with sprocket holes between columns.
- Pastel polaroids with washi tape on every corner.
- A gallery wall with thick gold frames and brass labels.
