# Toggle switches
Four checkbox-based switch styles: wall rocker, ON/OFF slider, glowing lamp button and a pixel flip, no script needed.

## What it is
Settings switches for a personal site's control panel. Each one is a real checkbox hidden behind a drawn track and thumb, so state, keyboard and form submission are native.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-toggle-switch-set` - the `<label>` root with tokens
- `input[role="switch"]` - the hidden real checkbox, placed first
- `__track` and `__thumb` - the drawn parts (siblings after the input)
- `__text` - the label text
- variants `--rocker`, `--slide`, `--led`, `--pixel`

## Customise
| Token | Controls |
|---|---|
| `--ik-off`, `--ik-on` | track colours |
| `--ik-thumb`, `--ik-thumb-edge` | the knob |
| `--ik-ink` | outlines and text |
| `--ik-led` | lamp colour |
| `--ik-font`, `--ik-size` | type and overall scale (everything is in `em`) |
| `--ik-speed` | flip time |

Slots: label text, `checked` and `disabled` attributes.

## Behaviour
CSS only; `:checked` moves the thumb. The pixel variant sets its speed to zero so it snaps. Nothing is stored; wire the inputs to your own settings.

## Accessibility
`role="switch"` on a checkbox gives on/off announcements; the track is `aria-hidden`; focus is a blue ring around the track; the slider prints ON or OFF so state isn't colour-only. Reduced motion removes transitions.

## Remix ideas
- Toy-brick switches in primary colours.
- Flat pastel pill toggles for a cottagecore settings page.
- Neon tube switches that glow cyan when on.
