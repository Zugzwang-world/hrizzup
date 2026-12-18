# Twenty-one thumbnail art index
A graph-paper art corner: twenty-one titled thumbnails taped to the page, each opening in a viewer you can step through.

## What it is
The classic "art section" of a personal site, with a full grid of small pieces and a title under every one. All twenty-one pictures are tiny inline SVG paintings (a lighthouse, a goldfish, a robot tea party...), so the index needs no image files. Click a thumbnail to see it larger with its medium and year, then step with prev and next or the arrow keys.

## Seen on
- [daliwali.neocities.org](https://daliwali.neocities.org/): an art section of about twenty-one thumbnails, each with a title. Ours is an original rebuild of the idea, with invented artworks drawn in code.

## Anatomy
- `.ik-twenty-one-thumb-art-index` - root and tokens
- `__head` with `__heading` and `__count` - the heading line
- `__grid` / `__item` / `__thumb` - the grid; each thumb button holds an `__art` SVG and a `__title`, and carries `data-ik-title` and `data-ik-meta`
- `__viewer` with `__panel`, `__big`, `__bigtitle`, `__bigmeta`, `__nav` and `__btn` - the viewer overlay

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and heading fonts |
| `--ik-paper`, `--ik-grid-line` | the graph paper |
| `--ik-ink` | text colour |
| `--ik-accent` | heading and viewer title |
| `--ik-tape` | the tape on each thumbnail |
| `--ik-card`, `--ik-card-edge` | thumbnail card colours |
| `--ik-size` | minimum thumbnail width |

Slots: add or remove `__item` list entries; swap each inline SVG for an image tag if you have real art.

## Behaviour
Clicking a thumbnail copies its picture into the viewer. Prev and next wrap around; arrow keys step; Escape, the close button or a click outside closes it and returns focus to the thumbnail. Tab stays inside the viewer while it is open. Nothing is stored. Hover lifts a thumbnail; reduced motion removes the lift.

## Accessibility
Thumbnails are real buttons whose accessible name is the title; the viewer is a labelled modal dialog with a focus trap and keyboard controls. Pictures are decorative, with titles carrying the meaning.

## Remix ideas
- A dark museum wall with gold frames and brass title plates.
- A pixel-art sprite sheet where each thumbnail is a game character.
- Add category filters (ink, paint, digital) above the grid.
