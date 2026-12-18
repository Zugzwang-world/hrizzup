# Progress and loading bars
Five working progress bars: installer blocks, barber-pole stripes, a game health bar, a bar that sticks at 99% and a five-step tracker.

## What it is
A family of bars for loading screens, installers and game panels. Each one is its own root, so pick one or lift several. They run on a fake timer; wire `--ik-value` to your own progress instead.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-progress-bars-set` - one bar card; variants `--blocks`, `--stripes`, `--health`, `--liar`, `--steps`
- `__label` - title
- `__track` - the `role="progressbar"` well; `__fill` - the bar
- `__readout`, `__pct`, `__again` - percentage text and replay button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-text`, `--ik-card` | text and card colours |
| `--ik-well` | track background |
| `--ik-bar`, `--ik-bar-2` | bar and stripe colours |
| `--ik-edge-light`, `--ik-edge-dark` | bevels |
| `--ik-bar-h` | bar height |

Slots: label, `data-ik-mode`, `data-ik-speed`. The script writes `--ik-value` on each root.

## Behaviour
`steady` fills with random bursts; `drain` empties like a boss bar and turns amber then red; `liar` races to 99% and stops; `steps` advances one fifth per click. Intervals stop when a bar finishes. Stripes scroll in CSS. With reduced motion stripes stand still and bars move in slow, large steps.

## Accessibility
`role="progressbar"` with `aria-valuenow` updated on every change; the percentage is also plain text. Buttons have visible focus.

## Remix ideas
- Pixel hearts that fill one by one for a lives meter.
- A candy-cane pole with glitter for a winter page.
- A cassette tape that winds from one reel to the other as it loads.
