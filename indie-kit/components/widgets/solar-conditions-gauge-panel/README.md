# Solar conditions gauge panel
A radio-shack style panel of needle gauges and a band table showing invented sky conditions.

## What it is
A decorative data widget in the spirit of the live space-weather pictures radio hobbyists embed. All numbers here are made up and drawn locally; no data is fetched.

## Seen on
[camo93.neocities.org](https://camo93.neocities.org/): a ham radio page embeds a live solar-terrestrial data image. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-solar-conditions-gauge-panel` root
- `__head`, `__title`, `__lamp` header with blinking lamp
- `__gauges` / `__gauge` (`__arc`, `__needle`, `__hub`, `__num`) three dials
- `__bands` band table
- `__foot`, `__status`, `__refresh`

## Customise
| Token | Meaning |
|---|---|
| `--ik-font` | panel font |
| `--ik-panel`, `--ik-panel-edge`, `--ik-glass` | surfaces |
| `--ik-ink`, `--ik-dim`, `--ik-warn`, `--ik-bad` | text colours |
| `--ik-needle` | needle colour |
| `--ik-size` | panel width |

Slots: title, each gauge's `data-min`, `data-max`, `data-val`, band rows, status line, `data-ik-interval` (seconds; 0 turns auto updates off).

## Behaviour
Needles ease to their value. Refresh picks new random readings and a new status line; it also runs every interval while the tab is visible. Nothing is stored. Reduced motion removes easing and auto updates.

## Accessibility
Readings are text; dials are hidden decoration; the status line has `role="status"`; the button is a real button with a visible focus ring.

## Remix ideas
- A lighthouse keeper's tide and fog panel.
- A garden greenhouse monitor with soil and sun dials.
- A cream-coloured 1970s lab instrument with chunky knobs.
