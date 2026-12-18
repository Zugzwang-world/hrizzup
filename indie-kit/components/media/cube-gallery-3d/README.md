# 3D cube gallery
A CSS 3D cube of six painted pictures that spins on its own, can be dragged, and snaps to any face.

## What it is
A vaporwave showpiece: six faces (sunset grid, palm, moon, pyramid, stars, tiles) built from CSS gradients on a real 3D cube with a soft floor shadow. Spin it, drag it, tilt it with arrow keys or jump straight to a face.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cube-gallery-3d` - root, tokens, `data-ik-spin` (degrees per second)
- `__title` - banner text
- `__scene` - perspective box; `__cube` - the turning solid; `__floor` - shadow
- `__face` with side modifiers (`--front`, `--right`, `--back`, `--left`, `--top`, `--bottom`) and a picture class (`__pic--sunset` and so on), each with a `figcaption`
- `__label` status and `__bar` with `__btn` buttons (`data-ik-face`), `__btn--spin`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-size` | cube edge length |
| `--ik-pink`, `--ik-cyan`, `--ik-mint` | neon accents |
| `--ik-ink`, `--ik-text` | dark and light text colours |
| `--ik-edge` | face border colour |
| `--ik-persp` | perspective depth |

Slots: face pictures and captions (swap a gradient for an `img`), the title and button names.

## Behaviour
A `requestAnimationFrame` loop adds rotation while spin is on; it stops when dragging, when the tab is hidden, and under reduced motion (the cube then starts still). Face buttons stop the spin and turn to that face by the shortest route. Drag and arrow keys tilt freely. Nothing is stored.

## Accessibility
The cube is focusable with a label; arrows turn it; buttons reach every face; the current picture is announced in a status line; spin is a toggle button with `aria-pressed`.

## Remix ideas
- A dice cube with pip faces that you can roll and land on a number.
- A museum-case cube with white plinth, marble floor and brass captions.
- A pixel-art cube with chunky nearest-neighbour textures and 8-bit labels.
