# Lava lamp badge shelf
Four CSS lava lamps bubbling on a shelf above built-with and host badge buttons.

## What it is
The animated-gif lava lamp badge, rebuilt without any image: each lamp is a tapered glass with three blobs that rise, stretch and sink. Click a lamp to switch it off (the blobs freeze and the glass dims). Below are two bevelled badge buttons ("built with", "hosted at") and an all-lamps switch.

## Seen on
- [anlucas.neocities.org](https://anlucas.neocities.org/): a badge section combining lava-lamp animations with built-with and hosting buttons. Ours is an original rebuild of the idea, in our own CSS.

## Anatomy
- `.ik-site-badges-lava-lamps` - root panel
- `__title` - heading
- `__shelf` / `__item` - the shelf and its four slots
- `__lamp` (with colour modifiers `--pink`, `--lime`, `--blue`, `--amber`), `__glass`, `__blob`, `__base`
- `__buttons` with `__btn` (`--built`, `--host`, `--all`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-panel` | panel background |
| `--ik-edge`, `--ik-text` | frame, title and text |
| `--ik-pink`, `--ik-lime`, `--ik-blue`, `--ik-amber` | lamp colours |
| `--ik-glow-speed` | blob rise time |

Slots: add or remove lamp `li`s, change a lamp's `--ik-hue`, and edit the button text and links.

## Behaviour
Each lamp toggles on and off; the "all" button turns every lamp off or on. Lamp states are saved in `localStorage` under `ik:site-badges-lava-lamps`. Under reduced motion the blobs sit still at different heights.

## Accessibility
Lamps and the all-switch are buttons with `aria-pressed` and descriptive labels. The two badges are links. Motion is slow (one rise takes nine seconds) and never flashes.

## Remix ideas
- Ocean-themed lamps with jellyfish shapes in a dark teal panel.
- A single big lamp as a page-footer ornament with the badges hanging as a mobile.
- Neon-sign version with the lamps drawn as outlines on a brick wall.
