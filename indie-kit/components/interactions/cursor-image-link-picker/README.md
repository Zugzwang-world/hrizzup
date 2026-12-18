# Cursor image link picker
A tiny "free cursor!" link, repeated at the top and bottom of the page, that swaps the whole page's mouse cursor between four hand-drawn designs.

## What it is
The old indie trick of putting a small cursor picture in a link at the top and bottom of every page so visitors can grab the cursor too. Ours goes one step further: clicking either link sets that cursor live across the page, and a shelf of four swatches lets people choose directly. The cursors (pixel arrow, paw print, star wand, little frog) are generated as tiny SVGs by the script, so there are no image files.

## Seen on
- [liedown1.neocities.org](https://liedown1.neocities.org/): a small cursor image link repeated at the top and bottom of its pages. Ours is an original rebuild of the idea, with invented cursors drawn in code.

## Anatomy
- `.ik-cursor-image-link-picker` - root; it carries `--ik-cursor` and `--ik-cursor-link`, which the script sets
- `__bar--top`, `__bar--bottom` - the two bars, each holding a `__link` with a `__pic` preview and `__label`
- `__shelf` / `__swatch` - the cursor choices (built by the script)
- `__playground` with `__tile` and `__pad` - things to point at; the pad makes `__ripple` rings
- `__name` - the current cursor's name in the hint line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and hand-written fonts |
| `--ik-bg`, `--ik-bar`, `--ik-bar-ink` | page and bar colours |
| `--ik-ink`, `--ik-edge` | text and outline colours |
| `--ik-accent` | title colour |
| `--ik-tile`, `--ik-water` | tile and ripple-pad colours |

Slots: the `cursors` list in `script.js` (name, drawing, hotspot), the bar text, `data-ik-start` (first cursor).

## Behaviour
Either link cycles to the next cursor; a swatch picks one directly. The choice is stored in `localStorage` under `ik:cursor-image-link-picker` and the previews update everywhere. Cursor images are 32 by 32, the largest size browsers reliably allow. Ripples fade out; reduced motion shows a still ring briefly.

## Accessibility
Links, swatches and the pad are keyboard operable with visible focus; swatches expose `aria-pressed`. Custom cursors are only a visual extra: touch and keyboard users still see the preview picture, and the hint line names the current cursor. Standard pointer cursors remain on links as a fallback.

## Remix ideas
- A glittery y2k set: sparkle arrow, heart pointer, butterfly busy-cursor.
- A pixel-sword cursor pack for a fantasy game fan site, with a click sound.
- Add an animated-cursor option that swaps frames while the mouse moves.
