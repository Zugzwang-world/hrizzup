# Creature thumbnail grid
A grid of twelve drawn creature thumbnails, each with a name and tagline, that opens its file with a big picture, facts and notes.

## What it is
The classic monster-catalogue page: a wall of small portraits, every one with a name and a one-line tagline, and a click to read more. The creatures are drawn by the script as small SVG pictures from a few shapes (blob, spiky, tall, jelly, eyes, worm, moth, crab) in different colours and eye counts, so each one looks different and no image file is needed.

## Seen on
- [bogleech.com](https://bogleech.com/mortasheen.htm): grids of creature thumbnails each linking to a detail page with a name and tagline.

Ours is an original rebuild of the idea, with our own creatures, art and copy.

## Anatomy
- `.ik-creature-thumbnail-grid` - root and tokens
- `__head` - title and hint
- `__grid` of `__tile` links; each holds `__art`, `__name` and `__tag`
- `__file` - the open file: `__big`, `__file-name`, `__file-tag`, `__facts` (`__habitat`, `__danger`) and `__notes`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-bg`, `--ik-tile` | panel and tile colours |
| `--ik-ink`, `--ik-dim` | text |
| `--ik-glow` | names and selection |
| `--ik-line` | borders |
| `--ik-cols` | thumbnail columns |

Slots: each tile's name, tagline and `data-ik-art="shape;body colour;shadow colour;eyes"` plus the three file fields. Add a shape by adding a function to `SHAPES` in script.js.

## Behaviour
On load the script paints every thumbnail and opens the first creature. Clicking a tile opens its file in the side panel (under the grid on narrow screens, above it on phones). Links are `href="#"` and held in place; point them at real detail pages and remove the click handler. Nothing is stored. Eyes blink every few seconds; reduced motion keeps them open.

## Accessibility
Tiles are links whose text is the creature's name and tagline; pictures are `aria-hidden`; the current tile has `aria-current`; the file panel is a polite live region.

## Remix ideas
- A bright toy-shop catalogue with rounded cards and price tags in place of danger.
- A faded field-guide look on tea-stained paper with Latin names.
- Pixel-art sprites on a 16-colour palette, in the style of an old monster-collecting game.
