# Flashlight dark reveal
A pitch-dark cave journal where only a torch beam following the pointer shows what is on the page.

## What it is
The page is covered by a dark layer with a soft circular hole cut at the pointer, so you explore by moving the light. Six little discoveries are hidden around the cave (a bat, handprints, glow mushrooms, a chest, a torn map and a note); lighting each one ticks it off. Until the visitor takes over, the beam wanders by itself so the demo is never just black.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flashlight-dark-reveal` - root: focusable cave; `data-ik-radius` sets the beam size in pixels
- `__scene` - the lit world underneath, with `__drips` (stalactites) and the `__item` discoveries (`data-ik-find`)
- `__dark` - the darkness layer, a radial gradient driven by `--ik-x`, `--ik-y` and `--ik-beam` (these three are written by the script)
- `__glow` - a warm tint over the lit circle
- `__top`, `__title`, `__tools`, `__count`, `__btn` - always-visible bar with the counter and buttons (smaller beam, bigger beam, lights on, reset)
- `--lit` modifier - lights on; `__item--found` - a discovery that has been lit

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-rock` | colour of the world under the dark |
| `--ik-ink`, `--ik-amber` | text and accent colours |
| `--ik-dark` | colour of the darkness |
| `--ik-beam` | beam radius (the script overwrites it from `data-ik-radius` and the buttons) |
| `--ik-fade` | how fast the lights come on |

Slots: the discoveries and their text (give any element `data-ik-find` to have it counted), the title, `data-ik-radius`.

## Behaviour
Pointer, finger or arrow keys (Shift for bigger steps, root must be focused) move the beam. The script checks, on each move, whether the beam has reached the centre of a discovery and marks it found. The idle wandering uses `requestAnimationFrame` only until the first input, and pauses in hidden tabs. Nothing is stored. With reduced motion the beam does not wander and the eyes stop blinking.

## Accessibility
All the text is real and in the page, so screen readers read everything regardless of the beam. "lights on" (a toggle button) removes the darkness for anyone who cannot use the beam. The root is focusable with an explanatory label and an outline, and the beam size can be changed with buttons. The only movement is slow; nothing flashes.

## Remix ideas
- A night-time museum map where the beam reveals exhibits and their labels.
- A "haunted bedroom" page, with creepier things hiding in the corners and a pale blue beam.
- A treasure-hunt page for a game night where the beam is a magnifying glass over a paper map.
