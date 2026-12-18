# Snake game
The classic grow-as-you-eat snake on a canvas, in a neon arcade cabinet with score and best score.

## What it is
Steer a glowing snake around a checkered board, eat the pink dots and don't hit a wall or your own tail. Arrow keys or WASD on a keyboard, on-screen arrows or swipes on touch. The best score is remembered.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-snake-game` - root; `data-ik-cols`, `data-ik-rows`, `data-ik-speed` (ms per step)
- `__marquee` - cabinet sign; `__bezel` - screen surround with `__scores`
- `__screen` (focusable) holding `__canvas` and `__overlay` (`__msg`, `__start`)
- `__pad` with four `__dir` buttons, shown on narrow screens; `__hint` live line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | cabinet lettering |
| `--ik-cabinet`, `--ik-cabinet-edge` | cabinet body and trim |
| `--ik-board`, `--ik-grid` | playfield colours |
| `--ik-snake`, `--ik-snake-head` | snake body and head |
| `--ik-food` | the dot |
| `--ik-glow` | screen outline and messages |
| `--ik-text` | text |

Slots: marquee text, grid size and speed attributes.

## Behaviour
A `setInterval` steps the snake; it speeds up as you score and stops on game over, on a hidden tab, and when not started. Turns are queued so quick double-taps can't reverse into yourself. Best score is saved as `ik:snake-game`. Reduced motion stops the food pulsing.

## Accessibility
Start and direction controls are real buttons; the board takes focus after starting; messages update a live region. Keys are only captured while a game is running, so page scrolling is untouched otherwise.

## Remix ideas
- A green phone-screen monochrome snake with chunky pixels.
- A garden snake eating strawberries on a checked picnic cloth.
- A wall-wrapping "endless" mode with obstacles as rocks.
