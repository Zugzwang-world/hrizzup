# Chrome / metal text
Heading text filled with a mirror-metal gradient (sky, hard horizon line, ground) and a passing shine, in four metals.

## What it is
The glossy early-2000s chrome title. A hard-stop vertical gradient imitates a reflected horizon, a thin dark outline and stacked drop shadows give it weight, and a diagonal highlight sweeps across now and then. The demo lets you swap the big title between chrome, gold, copper and ice, and shows each metal on a small plate.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-chrome-metal-text` - root, holds the default (silver) metal tokens
- `__metal` - any chrome text; metal modifiers `__metal--gold`, `--copper`, `--ice` on the element, or `ik-chrome-metal-text--gold` etc. on the root (affects the title only)
- `__title`, `__word` - size classes
- `__picker`, `__btn` (`data-ik-metal`) - optional metal switcher
- `__plates`, `__plate` - sample swatches

## Customise
| Token | Controls |
|---|---|
| `--ik-m-top`, `--ik-m-sky`, `--ik-m-mid` | the sky half of the reflection |
| `--ik-m-line` | the dark horizon line |
| `--ik-m-ground`, `--ik-m-low`, `--ik-m-bottom` | the ground half |
| `--ik-m-edge`, `--ik-m-shadow` | outline and drop shadow colours |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-plate`, `--ik-plate-edge`, `--ik-text` | the panel and body text |
| `--ik-shine` | seconds per shine sweep |

Slots: the title, the plate words, the sub-line.

## Behaviour
The text is `color: transparent` with `background-clip: text`, so the gradient shows through the letters. The script only handles the metal buttons: it swaps a modifier class on the root and updates `aria-pressed`. Nothing is stored. With reduced motion the shine rests at the end of its sweep.

## Accessibility
The text stays real text, so screen readers read it as normal. The picker is a group of buttons with `aria-pressed`. Metal fills are light against the dark panel, with a dark outline for edge contrast; motion is a slow sweep, not a flash.

## Remix ideas
- Brushed-steel nameplate on a car-club page with a rivet border.
- Pink bubble-chrome for a pop-star fan page with sparkle stickers.
- Rusty iron version for a garage band: dark gradient stops and a scratchy outline.
