# Unlabelled sprite tile strip
A scrolling strip and a grid of tiny animated pixel characters, mostly unlabelled, which visitors can name themselves.

## What it is
A wall of small things nobody has explained: twenty-four little pixel creatures, each bobbing, hopping or swaying in its own tile, with a ribbon of them scrolling along the top. Only three have names. Pick any tile and give it a name; the name is kept in your browser.

## Seen on
- [unexplainedsightingsofcowboys.neocities.org](https://unexplainedsightingsofcowboys.neocities.org/): a strip and gallery of small character images and animations, many without labels. Ours is an original rebuild of the idea; all sprites here are drawn from scratch.

## Anatomy
- `.ik-unlabelled-sprite-tile-strip` - root
- `__h`, `__sub` - heading and subtitle
- `__strip`, `__track`, `__tile` - the scrolling ribbon (built by the script, hidden from screen readers)
- `__wall`, `__cell`, `__pick`, `__tag` - the gallery grid, its tile buttons and optional name tags
- `__anim-bob`, `__anim-hop`, `__anim-sway`, `__anim-blink` - the idle animations
- `__namer`, `__label`, `__input`, `__btn` - the naming form

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper`, `--ik-ink` | card and outlines |
| `--ik-tile`, `--ik-tile-2` | tile face and edge |
| `--ik-accent`, `--ik-focus` | selection and focus colours |
| `--ik-scroll-time` | strip speed |
| `--ik-tile-size` | gallery tile size |

Slots: in `script.js`, `SHAPES` holds 8x8 bitmaps (letters point to a palette), `PALETTES` the colours and `TILES` which shape and palette each tile uses, plus an optional label.

## Behaviour
The script builds each sprite as SVG pixels, lays out the grid and the duplicated strip. Picking a tile enables the form; "name it" saves the name under `ik:unlabelled-sprite-tile-strip` in `localStorage` and shows it as a tag. An empty name removes the tag. The strip pauses on hover. With reduced motion everything is still.

## Accessibility
Tiles are buttons with "Sprite N" labels and `aria-pressed`; the form is labelled; status text updates in the label. Names are plain text. No flashing.

## Remix ideas
- A sticker-album version where each tile is a holographic card with a number.
- A cave-wall version with carved glyphs that glow when you name them.
- A field-guide version where unlabelled tiles show "?" until you add a latin-sounding name.
