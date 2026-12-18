# Cursor trail (stars or hearts)
A trail of floating hearts, stars or both behind the pointer, with a shape picker.

## What it is
A kawaii cousin of the sparkle trail: little sticker-outlined shapes pop out behind the pointer and float upward while swaying and shrinking. The shape is configurable: hearts, stars, both alternating, or off. The demo is a candy-shop front page with a "pick your trail" panel.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cursor-trail-shapes` - root, holds tokens and `data-ik-shape`, `data-ik-gap`, `data-ik-colors`
- `__layer` - pointer-transparent layer holding the live shapes
- `__shape` - one floating shape (an inline SVG the script builds)
- `__banner`, `__title`, `__kicker`, `__face` - demo header
- `__menu`, `__items`, `__link` - demo shop list
- `__picker`, `__note`, `__choices`, `__choice` - the shape picker buttons (`data-ik-pick`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-pink`, `--ik-pink-soft` | main accent and its pale tint |
| `--ik-ink` | text colour |
| `--ik-card` | panel background |
| `--ik-mint` | panel border accent |
| `--ik-gingham` | the check pattern colour |
| `--ik-shape-size` | reference shape size |
| `--ik-float-time` | how long a shape floats |

Slots: shop text, `data-ik-shape` (`hearts`, `stars`, `mixed`, `off`), `data-ik-colors`, `data-ik-gap`. Add a new shape by adding a path to `PATHS` in the script and a button with `data-ik-pick`.

## Behaviour
Pointer movement drops a shape every `data-ik-gap` pixels, a press drops a small burst, and choosing a shape drops a sample above its button. At most 40 shapes live at once; each removes itself when its animation ends, so nothing loops. The choice is saved in `localStorage` as `ik:cursor-trail-shapes`. With reduced motion, shapes are rarer and just fade where they appear.

## Accessibility
The layer is `aria-hidden` with `pointer-events: none`. The picker is a group of buttons with `aria-pressed`, fully keyboard operable, and "none" turns the effect off for anyone who finds it distracting. Text is dark on near-white panels. Nothing flashes.

## Remix ideas
- Tiny flames and embers rising for a campfire stories page.
- Autumn leaves in four colours drifting down instead of up.
- Pixel-art coins and gems for a game-collection page.
