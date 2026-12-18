# Custom checkboxes and radios
Real checkboxes and radios redrawn as hearts, a five-star rating and pixel boxes, with no script.

## What it is
Three fieldset styles. Hearts turn from outline to solid; a star rating lights every star up to the chosen one; pixel boxes tick with a check built from square blocks. All are native inputs with `appearance: none`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-checkbox-radio-custom` - the fieldset root; tokens live here
- `--hearts` - checkboxes drawn with a unicode heart
- `--stars` - radios in `__stars`; each `<input>` is followed by its `<label>`, listed 5 down to 1 and flipped with `row-reverse`
- `--pixel` - square-notched checkboxes and radios
- `__sr` - text read by screen readers only

## Customise
| Token | Controls |
|---|---|
| `--ik-heart`, `--ik-heart-off` | heart colours and frame |
| `--ik-star`, `--ik-star-off` | star colours |
| `--ik-pixel-on`, `--ik-pixel-bg`, `--ik-pixel-edge` | pixel box |
| `--ik-ink` | text and focus |
| `--ik-font`, `--ik-size`, `--ik-speed` | type and pop speed |

Slots: legends and option text. For 3 or 10 stars add or remove pairs.

## Behaviour
Pure CSS. Hovering stars previews the rating; checking stores it in the real radio group. Reduced motion drops the pop and rotate.

## Accessibility
Keyboard and screen-reader behaviour is the browser's own: Space toggles checkboxes, arrow keys move through radios. Focus shows a thick outline on the box or star.

## Remix ideas
- Paw prints and bones for a pet-rescue site.
- Wax-seal circles that fill when picked.
- Chunky sticker checkmarks with a drop shadow.
