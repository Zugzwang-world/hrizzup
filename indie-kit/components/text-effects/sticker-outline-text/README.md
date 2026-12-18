# Sticker outline text
Thick die-cut sticker lettering: bold colour fill, fat white border, thin dark cut line and a lifted shadow.

## What it is
Text that looks like a vinyl sticker. A wide stroke painted behind the fill makes the white border, stacked one-pixel shadows draw the cut line around it, and a soft shadow lifts it off the surface. The demo is a laptop lid covered in jokey stickers you can click to re-stick at a new angle.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-sticker-outline-text` - root (the lid), holds tokens
- `__sticker` - one sticker button, with colour modifiers (`--pink`, `--lime`, `--sky`, `--amber`, `--red`, `--violet`, `--teal`), size modifiers (`--huge`, `--big`) and font modifiers (`--serif`, `--hand`)
- `__txt` - the lettering itself (carries the outline and shadows)
- `__hint`, `__shuffle` - caption and shuffle button; `__sr` - hidden heading

## Customise
| Token | Controls |
|---|---|
| `--ik-lid`, `--ik-lid-hi` | the surface the stickers sit on |
| `--ik-edge` | the sticker border colour |
| `--ik-line` | the thin cut line |
| `--ik-outline` | border thickness (in em) |
| `--ik-font-a` to `--ik-font-d` | the four lettering fonts |
| `--ik-fill` (per sticker) | the letter colour |

Slots: the sticker words; `data-ik-tilt` on each sticker sets its starting angle in degrees.

## Behaviour
Clicking a sticker gives it a new random tilt (at least 4 degrees from the old one); "shuffle all" does it for every sticker. Hover lifts a sticker slightly. Nothing is stored. With reduced motion the tilt changes instantly instead of springing.

## Accessibility
Each sticker is a real `<button>` with its words as the label; a hidden heading names the section. Fill colours are dark and saturated against the white border, and focus shows a dashed outline. Motion is a short spring, not a flash.

## Remix ideas
- Pastel kawaii stickers with a pink border and tiny star dots.
- Skate-deck graphic lettering in two outline colours.
- Cereal-box mascot badges where each sticker is a tab linking to a page.
