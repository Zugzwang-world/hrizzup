# CRT monitor frame
Your content on the glowing, scanlined glass of a beige tube monitor, with working power, brightness and glow controls.

## What it is
A chunky beige monitor on a stand. The curved glass shows an amber-phosphor bulletin board for an invented moth club, with a three-item menu. Under the screen sit a brightness slider, a glow slider, a power light and a power button that really switches the picture off and on with a collapsing-line effect.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [hbaguette.neocities.org](https://hbaguette.neocities.org/) - Title image flanked by left and right CRT frame gifs.

## Anatomy
- `.ik-crt-monitor-frame` - root; tokens and `data-ik-power` (`on` or `off`)
- `__case`, `__bezel`, `__glass` - the plastic, the sunken bezel and the curved glass
- `__screen` - the scrollable content layer (phosphor colour, glow, brightness)
- `__scan` (rolling band) and `__shine` (reflection and vignette) - overlays; scanlines are on `__glass::before`
- `__head`, `__menu` with `__item`, `__pane`, `__prompt` - the demo content
- `__chin` with `__brand`, `__knob` sliders, `__led`, `__power`
- `__neck`, `__foot` - the stand

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | screen and label font |
| `--ik-case`, `--ik-case-dark`, `--ik-case-light` | plastic colours |
| `--ik-phosphor` | text colour on the glass |
| `--ik-screen-bg` | glass colour |
| `--ik-glow` | text glow radius (the slider sets it) |
| `--ik-bright` | brightness (the slider sets it) |
| `--ik-led` | power light |
| `--ik-on-time` | length of the switch-on effect |

Slots: everything inside `__screen`; swap in any page content. The menu panes use `data-ik-pane` and `data-ik-panebody` pairs.

## Behaviour
Power toggles the screen and plays the switch-on effect; while off, the content is hidden and inert. The sliders set the brightness and glow and are remembered in `localStorage` under `ik:crt-monitor-frame`. Menu buttons or the keys 1 to 3 change pane. The boot line types itself. Reduced motion removes the switch-on effect, rolling band, cursor blink and typing.

## Accessibility
All controls are real buttons and range inputs with focus rings and labels. Switching off hides the content from keyboard and screen reader users, as a real monitor would. Amber on near-black is well above 4.5:1 even at the lowest brightness setting of 40 percent.

## Remix ideas
- Green phosphor on black with a heavier curve and a chunky terminal font.
- A white-case all-in-one computer from the late 90s with a translucent blue shell.
- A tiny black-and-white security monitor with a timestamp in the corner.
