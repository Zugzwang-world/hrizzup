# Channel dial switcher
A woodgrain 1970s television whose big rotary dial changes the section on screen, with a burst of static between channels.

## What it is
Tabs, but as a television. Each section is a channel. Turn the chunky knob (drag it, press arrow keys, or click a numbered mark) and the picture switches after a flash of static, with a green on-screen channel number.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-channel-dial-switcher` - root; gets `--tuning` briefly on a change and `--dragging` while dragging
- `__set` - the wooden cabinet, with `__tube`/`__screen` and `__console`
- `__show` - one channel (`data-ik-channel`, `data-ik-name`); `__osd` shows the number; `__static` is the noise overlay
- `__dialbox` holds `__marks` (numbered buttons made by the script) and the `__knob` with its `__pointer`
- `__brand`, `__hint`, `__grille` - plate, instruction and speaker

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | cabinet |
| `--ik-glass`, `--ik-glow` | screen and its text |
| `--ik-knob`, `--ik-knob-dark` | knob finish |
| `--ik-chrome` | trim and brand plate |
| `--ik-font` | text |
| `--ik-turn-time` | turn and static time |

Slots: any number of `__show` articles (the dial spreads them over 200 degrees), brand plate, hint.

## Behaviour
The script builds a numbered mark for each channel and turns the knob with `--ik-angle`. Dragging works out the angle from the dial's centre and snaps to the nearest channel. Changing channel shows the matching show, updates the on-screen number and plays the short static flash. Nothing is stored. Reduced motion switches instantly without the spin or static.

## Accessibility
The knob has `role="slider"` with min, max, now and a readable `aria-valuetext` such as "Channel 3, Music". Arrow keys, Home, End and digits work. The channel buttons carry full labels. Static is a single short fade, never a flicker.

## Remix ideas
- A pocket transistor radio with a tuning needle that slides along a station scale.
- A spaceship console with a metal selector switch and green phosphor displays.
- A kawaii toy-phone with a rotary number dial that clicks back after each pick.
