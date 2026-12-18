# CRT settings overlay
A pure-CSS tube-monitor scanline and round-glass shadow layer, with a settings panel that turns it off or dials it down.

## What it is
A full-bleed amber terminal page wearing a CRT overlay: fine horizontal scanlines plus a dark vignette at the edges, laid over everything but never intercepting clicks. The page sits inside a dark plastic bezel (`--ik-bezel`, `--ik-radius`) with a rounded tube, a warm phosphor bloom, a soft glare spot and a faint brighter raster band, all still CSS gradients. The sample card is a settings screen where visitors can switch the effect off, change line strength, drop the shadow or add a slow brightness drift.

## Seen on
[frammyjammy.com](https://frammyjammy.com/settings): a settings page offering a pure-CSS CRT scanline and radial shadow overlay that can be switched off. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-crt-settings-overlay` - root, tokens and `data-ik-strength`
- `__screen` and `__card` - the page and its content card
- `__panel` with `__on`, `__strength`, `__vignette`, `__hum` - the settings controls
- `__glass` - the overlay itself (scanlines and shadow), `pointer-events: none`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-phosphor`, `--ik-dim` | screen, text and secondary text colours |
| `--ik-line-color` | scanline colour as `r, g, b` |
| `--ik-lines` | scanline opacity (the slider writes this) |
| `--ik-shadow` | edge-shadow darkness |
| `--ik-pitch` | distance between scanlines |
| `--ik-font` | text font |

Slots: card content, and `data-ik-strength` for the default line strength.

## Behaviour
Each control flips a class or sets `--ik-lines` on the root; the choices are saved in `localStorage` under `ik:crt-settings-overlay`. Line strength is capped so text stays legible. The hum is a slow 6-second fade, never a flash. Reduced motion ignores the hum and stops the cursor blink.

## Accessibility
The overlay is `aria-hidden` and ignores pointer events. Every control is a labelled native input and the effect can be disabled entirely. Amber text on near-black is far above 4.5:1 even with lines on.

## Remix ideas
- A green phosphor monitor with a slight RGB colour fringe on the text.
- A grey-and-white early-computer look with a thick bezel frame.
- A rainy-window overlay in place of scanlines, with the same on/off panel.
