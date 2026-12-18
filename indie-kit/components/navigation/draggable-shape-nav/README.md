# Draggable shape navigation
Site navigation as loose shapes you can drag around and click to travel.

## What it is
Instead of a menu bar there is a board with five chunky flat-colour shapes, each a link. Pick one up and drop it anywhere; click (or press Enter) and the page card names the place you travelled to. Buttons tidy the shapes into a row, scatter them, or put them back. Positions are remembered.

## Seen on
- [bisha.neocities.org](https://bisha.neocities.org/): navigation made of draggable shapes that stand in for any menu bar.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-draggable-shape-nav` - root `nav`, tokens
- `__board` - the grid board the shapes live on
- `__page`, `__kicker`, `__here`, `__blurb` - the card showing where you are
- `__shape` (plus `--circle`, `--triangle`, `--square`, `--star`, `--hex`) - each link, holding an SVG outline and a `__label`; `data-x` and `data-y` are its starting spot in percent
- `__tools`, `__tidy`, `__scatter`, `__reset` - arrange buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-board`, `--ik-grid` | board and grid lines |
| `--ik-ink` | outlines and text |
| `--ik-circle`, `--ik-triangle`, `--ik-square`, `--ik-star`, `--ik-hex` | each shape's fill |
| `--ik-shape-size` | shape size |

Slots: labels, `href`s, start positions, and `data-title` / `data-blurb`. In a real site drop the card and let the links navigate (remove `preventDefault` in the click handler).

## Behaviour
Pointer events drag a shape (moves under 5px count as clicks); positions are kept in `localStorage` under `ik:draggable-shape-nav`. Arrow keys move a focused shape by 3 percent (8 with Shift). Tidy, scatter and reset slide shapes to new spots. Reduced motion removes the slide and hover tilt.

## Accessibility
Shapes are real anchors in a labelled `nav`; keyboard users can open them, nudge them, or tidy them into a straight tab-order row. The current shape has `aria-current`; the card is a polite live region.

## Remix ideas
- Planets that orbit slowly until grabbed, on a starfield.
- Torn paper scraps pinned to a corkboard with tape on each corner.
- Stained-glass tiles that snap to a grid when dropped.
