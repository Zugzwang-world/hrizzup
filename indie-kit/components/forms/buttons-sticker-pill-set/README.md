# Sticker and pill buttons
Hand-cut sticker buttons: thick ink outline, hard offset shadow, a jaunty tilt, in pill, round and tag shapes.

## What it is
Buttons that look like stickers slapped on a notebook. Each is a flat-colour shape with a heavy outline and a solid shadow. They alternate their tilt, lift on hover and squash flat on press.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-buttons-sticker-pill-set` - any `<a>` or `<button>`; tokens live here
- colours `--yellow`, `--pink`, `--mint`, `--blue`, `--orange`, `--white`
- shapes: default pill, `--round` badge, `--tag` dashed label
- `aria-current="page"` adds a wavy underline

## Customise
| Token | Controls |
|---|---|
| `--ik-fill` | sticker colour |
| `--ik-ink` | outline, text, shadow |
| `--ik-offset` | shadow distance |
| `--ik-tilt` | resting rotation (alternates by child position) |
| `--ik-font`, `--ik-size` | label type |
| `--ik-speed` | hover and press speed |

Slots: labels and modifiers. Wrap them in any flex row.

## Behaviour
Pure CSS. Hover straightens and lifts; press moves the sticker onto its shadow. Reduced motion removes transitions.

## Accessibility
Native links or buttons, black-on-pastel contrast well above 4.5:1, heavy focus outline, current page not shown by colour alone.

## Remix ideas
- Holographic foil stickers with a conic-gradient fill.
- Washi-tape labels: rectangular, no shadow, torn ends.
- Dark mode: white ink on deep colours with neon offset shadows.
