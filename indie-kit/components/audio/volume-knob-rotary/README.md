# Rotary volume knob
A hi-fi amp faceplate with draggable metal knobs for volume and tone.

## What it is
A brushed-aluminium rotary knob with a ring of ticks that light up as you turn it, a second smaller knob for tone (a low-pass filter), a needle meter and a power lamp. Turn the knob by dragging around its centre, scrolling over it or using the arrow keys. Press POWER to hear a slow looping synthesized pad whose loudness and brightness follow the knobs.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-volume-knob-rotary` - root
- `__head` (`__brand`, `__power`, `__lamp`)
- `__deck` with `__unit` blocks: `__dial` (`__ticks`, built `__tick` and `__numeral` marks, `__knob` with `__cap`), `__label`, `__out`
- `__meter` (`__needle`, `__scale`)
- `__hint`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-panel`, `--ik-panel-light` | faceplate |
| `--ik-ink` | engraved text |
| `--ik-metal`, `--ik-metal-dark` | knob metal |
| `--ik-glow` | lit ticks and lamp |
| `--ik-mark` | pointer line |
| `--ik-knob-size` | knob size |

Slots: brand and model text, labels, the `data-value` start value on each knob. The knob logic is generic: give any element `data-name`, `role="slider"` and wire `apply()` to your own audio element's `volume`.

## Behaviour
The knob turns by the change in pointer angle around its centre, which feels like a real dial and never jumps. Values (0 to 10, tenths) are saved in `localStorage` under `ik:volume-knob-rotary`. The audio only starts when POWER is pressed and pauses when the tab is hidden. Loudness follows a squared curve so the low end is gentle.

## Accessibility
Knobs are focusable sliders with value text and full keyboard control. The power button has `aria-pressed`. The needle is decorative.

## Remix ideas
- A chunky cartoon knob in candy colours for a toy radio page.
- A black glass knob with a single blue LED ring for a cyber look.
- A tiny corner volume dial with only a ring of dots.
