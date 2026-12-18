# Fanclub doodle booth
A fanclubs heading with a click-to-doodle prompt that opens a small drawing booth and pins visitors' doodles to a cork wall.

## What it is
A club page where members draw instead of typing. Click the dashed prompt, scribble on the little canvas with five colours, three brush sizes and star, heart and smiley stamps, then "pin it!" to add your drawing to the cork wall.

## Seen on
- [sabrin.party](https://sabrin.party/): under a fanclubs heading, a prompt to click and leave a doodle. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-fanclub-doodle-booth` - root
- `__h`, `__sub` - heading and subtitle
- `__open` - the click-to-doodle prompt
- `__booth`, `__canvas`, `__tools` - the drawing area; `__swatch`, `__tool`, `__pin` are its buttons
- `__wall` and `__note` - the cork wall and each pinned doodle (`__note--seed` are built-in drawings)
- `__msg` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-paper`, `--ik-ink` | paper and outlines |
| `--ik-red`, `--ik-yellow`, `--ik-teal` | heading, booth and pin button |
| `--ik-pin` | drawing pin colour |

Slots: heading, subtitle, the seed doodles (inline SVG), and `data-ik-max` for how many visitor doodles to keep.

## Behaviour
Pointer events draw smooth lines (mouse, pen or touch). Stamps drop near the last pointer position and work from the keyboard. Undo keeps the last 20 steps. Pin saves the canvas as a small PNG data URL in `localStorage` under `ik:fanclub-doodle-booth` (newest 12) and redraws the wall. A real site would post the image to a server instead. With reduced motion the new note simply appears.

## Accessibility
Freehand drawing needs a pointer, so the stamps provide a keyboard route to making and pinning a doodle. Controls are real buttons with `aria-pressed` and visible focus. Saved doodles have alt text.

## Remix ideas
- A fridge-door version with magnets instead of pins.
- A glitter-pen midnight version on a black wall with neon colours.
- A classroom version where each doodle gets a gold-star sticker.
