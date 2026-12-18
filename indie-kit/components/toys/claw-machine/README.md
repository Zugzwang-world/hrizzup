# Claw machine
A playable arcade claw machine: slide the claw, drop it, and try to carry a plushie to the chute before it slips.

## What it is
A hot-pink cabinet with a glass window, a pile of seven little plushies (a bear, a duck, a frog, a bunny, a star, a robot and a cat, all drawn in inline SVG), a coin counter and a prize door. You get a handful of coins; each drop is a real attempt, and the closer the claw is to a plushie's middle, the better the grip. Grips can slip on the way up.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-claw-machine` - root, holds the tokens and the `data-ik-*` settings
- `__sign` (`__bulbs`, `__title`, `__tag`) - the marquee on top
- `__glass` - the focusable window; `__field` is the playfield inside it
- `__rail`, `__carriage` (`__trolley`, `__cable`, `__hub`, `__prong`) - the claw and its cable
- `__pile` - prizes, built by the script; `__chute` and `__floor` - the drop hole and floor
- `__panel` - `__lcd`, `__btn` (left and right), `__drop`, `__reset`, `__tray` (won prizes)
- `__msg` - the status line; `__life` - the lifetime counter

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | labels and messages |
| `--ik-cab`, `--ik-cab-dark`, `--ik-trim` | cabinet body, outline and yellow trim |
| `--ik-wall-top`, `--ik-wall-bottom` | back wall gradient |
| `--ik-floor-a`, `--ik-floor-b` | checkered floor |
| `--ik-panel` | control panel |
| `--ik-lcd-bg`, `--ik-lcd-fg` | LCD readout |
| `--ik-btn`, `--ik-drop-btn` | arrow buttons and the drop button |
| `--ik-prize` | prize width as a fraction of the window |

Slots: sign title and tagline, `data-ik-tries` (coins per game), `data-ik-prizes` (1 to 7), and the prize names and art in the `KINDS` list at the top of `script.js`.

## Behaviour
Holding the arrows (or the arrow keys while the window is focused) slides the claw. DROP (or Space) lowers it, closes it and lifts; if it caught something it carries it home to the chute, and the prize drops into the tray. A weak grip may slip on the way up. "Insert coins" resets the machine with a fresh pile. The script remembers your lifetime haul in `localStorage` under `ik:claw-machine`. The frame loop runs only while something is moving. With reduced motion the claw works at more than twice the speed, the carried prize does not swing, and the marquee stops blinking.

## Accessibility
The window takes focus and answers to the arrow keys and Space; the arrow and drop buttons are real buttons (hold Space or Enter on an arrow to slide). Results are announced through a status line. The drop button uses `aria-disabled` so keyboard focus is never lost. The marquee blinks about once a second and stops under reduced motion.

## Remix ideas
- A pastel bakery: cream cabinet, donut and croissant prizes, a cash-register chime-free LCD.
- A haunted midway version with ghost, bat and pumpkin prizes and a flickering green sign.
- A space-station cabinet with metal panels, alien toys and a chute labelled "airlock".
