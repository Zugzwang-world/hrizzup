# Fish tank
A canvas aquarium whose fish swim, chase the food you drop and blow bubbles.

## What it is
A wooden-framed tank with sand, plants and a little stone castle. Click or tap the water (or press "Drop food") and the nearest fish swim over to eat. Add fish, switch the tank lights off, or reset the whole tank.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fish-tank` - root, `data-ik-fish` sets the starting fish count
- `__title` - tank name; `__glass` - the water frame; `__canvas` - the drawing
- `__panel` with `__btn` buttons (`data-act` feed, add, light, reset) and `__status` live line
- `--dark` modifier on the root when the lights are off

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-wood`, `--ik-wood-dark` | the tank's frame |
| `--ik-water-top`, `--ik-water-bottom` | water gradient |
| `--ik-sand` | sand colour token (the canvas sand is drawn in script.js; edit there too) |
| `--ik-ink` | text colour |
| `--ik-button`, `--ik-button-dark` | button colours |
| `--ik-light` | reserved lamp strength |

Slots: the title, fish names and colours (`SPECIES` in script.js), starting fish count.

## Behaviour
A `requestAnimationFrame` loop moves fish, food and bubbles and pauses when the tab is hidden. The snack count is saved in `localStorage` as `ik:fish-tank`. With reduced motion fish drift slowly, plants stand still and no bubbles appear.

## Accessibility
All actions are real buttons; the canvas click has a keyboard twin ("Drop food"). The status line is polite live text. The Lights button uses `aria-pressed`.

## Remix ideas
- A cosy night-time tank with glowing jellyfish and a neon sign.
- A pixel-art version with chunky 16-colour fish on a dithered background.
- A pond with koi, lily pads and ripples when food lands.
