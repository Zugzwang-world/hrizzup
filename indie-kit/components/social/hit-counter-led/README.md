# Hit counter (LED)
A red seven-segment visitor counter on a steel panel that lights all segments, then settles on your number.

## What it is
A little electronics-panel counter. Each digit is seven SVG segments that glow red when on and sit dark when off, like a pocket calculator or a gas pump.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bmh.neocities.org](https://bmh.neocities.org/) - Digits hit counter labelled since June 2020.
- [cloverbell.neocities.org](https://cloverbell.neocities.org/) - FC2 visitor counter.
- [cloverstar.neocities.org](https://cloverstar.neocities.org/) - Visitor counter under the intro.
- [dimden.neocities.org](https://dimden.neocities.org/) - Hit counter image.
- [displayman.neocities.org](https://displayman.neocities.org/) - Flag counter and animated counter images.
- [ginder.neocities.org](https://ginder.neocities.org/) - Counter image in footer.

## Anatomy
- `.ik-hit-counter-led` - root panel holding tokens and `data-ik-*` settings
- `__label` - line above the display
- `__number` - wraps the spoken number (`__sr`) and the visual `__display`
- `__digit` (SVG) and `__seg` / `__seg--on` - generated digits and their segments
- `__foot` with `__model` and `__poke` - the footer line and the demo's "+1 visit" button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | label font |
| `--ik-plate`, `--ik-plate-edge` | panel and bezel |
| `--ik-label` | label text colour |
| `--ik-led-on`, `--ik-led-off`, `--ik-glow` | lit, unlit and glow colours |
| `--ik-glass` | display glass |
| `--ik-digit-width` | digit size (the glass and gaps scale with it) |
| `--ik-text-size` | label, model plate and button text |
| `--ik-power-up` | segment fade time |

Slots: label, model line, `data-ik-start`, `data-ik-digits`. Remove the `__poke` button on a real site.

## Behaviour
On load the count goes up by one for this visit and is saved in `localStorage` under `ik:hit-counter-led`. All segments of every digit light briefly, then the real number appears. The button adds a visit. A real counter would ask a server. Reduced motion skips the power-up.

## Accessibility
The number is plain text for screen readers; the drawn digits are `aria-hidden`. Lit red on black has strong contrast. Nothing flashes.

## Remix ideas
- Amber or green LEDs on a wooden hi-fi cabinet.
- Chunky pixel-art digits in a neon arcade cabinet.
- A blue VFD tube look with a faint scanline overlay.
