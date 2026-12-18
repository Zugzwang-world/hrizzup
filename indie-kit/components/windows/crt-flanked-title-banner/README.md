# CRT-flanked title banner
A site title on a glowing CRT screen with the monitor's case split into a left cap of knobs and vents and a right cap with a working power button.

## What it is
A page header built as three pieces that read as one chunky old monitor: a left side with vents and knobs, a centre screen carrying the title over a little sunset-skyline picture and scanlines, and a right side with a speaker grille, a power light and a power button. The side pieces are separate so a title image can be swapped without touching them.

## Seen on
[hbaguette.neocities.org](https://hbaguette.neocities.org/): the title image is flanked by left and right CRT frame pictures. Ours is an original rebuild of the idea, drawn in CSS and SVG.

## Anatomy
- `.ik-crt-flanked-title-banner` - root, a three-column grid; `data-ik-on` is `true` or `false`
- `__side--left` - `__vents`, `__knob`, `__label`
- `__tube` and `__screen` - the glass: `__art` (SVG), `__title`, `__sub`, `__scan` (scanlines and roll bar)
- `__side--right` - `__grille`, `__led`, `__power`

## Customise
| Token | Controls |
|---|---|
| `--ik-case`, `--ik-case-light`, `--ik-case-dark` | plastic body |
| `--ik-glass-edge`, `--ik-screen` | bezel and glass |
| `--ik-title`, `--ik-title-glow`, `--ik-phosphor` | title and subtitle colours |
| `--ik-led` | power light |
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-flicker` | flicker period |

Slots: title, subtitle, the SVG scene, side labels.

## Behaviour
The power button turns the screen off with a collapse to a dot and back on with a short warm-up. A faint brightness flicker (once every few seconds, small) and a slow roll bar run in CSS. Nothing is stored. Reduced motion shows a still screen; the button still switches it on and off.

## Accessibility
Title is an `h1`; decorative sides are `aria-hidden`; the power button has a label and `aria-pressed`, with a visible focus ring. The flicker is a gentle, slow change, far below three times a second.

## Remix ideas
- A green phosphor terminal case with a bulky grey bezel and a hand-written label.
- A pastel plastic toy television with antenna ears on the side caps.
- A cracked, taped-up monitor for a spooky site, with a flickering static title.
