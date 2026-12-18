# Slow gradient shift
A four-colour gradient that slides slowly behind scanline grain and sparkles, with a mood-board window whose palette chips fade the colours.

## What it is
The "mood" background: an oversized four-colour gradient whose position drifts back and forth over about 24 seconds, with a blurred conic glow turning slowly on top, a faint scanline-and-dot grain like an old monitor, and three twinkling sparkles. Four palettes are ready; picking one cross-fades the colours because they are registered with `@property`.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [divergentrays.com](https://divergentrays.com/) - Banner backdrop runs purple to teal.

## Anatomy
- `.ik-gradient-shift` - root, tokens, and the current palette in `data-ik-palette`
- `__wash` - the sliding gradient (`aria-hidden`)
- `__orb` - the turning blurred glow (`aria-hidden`)
- `__grain` - scanline and dot texture blended over the colours (`aria-hidden`)
- `__sparkle` (`--a`, `--b`, `--c`) - Unicode four-point stars that twinkle (`aria-hidden`)
- `__card` - a little window: `__bar` (`__file` name, `__knobs`), then `__body` with `__kicker`, `__title`, `__text`, `__picker` and `__chip` buttons, each with a `__swatch` preview

## Customise
| Token | Controls |
|---|---|
| `--ik-c1` to `--ik-c4` | the four gradient colours |
| `--ik-shift-time` | duration of one slide |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-edge`, `--ik-chip-bg`, `--ik-chip-text`, `--ik-font` | the card and chips |
| `--ik-bar-bg` | the window's title bar fill |
| `--ik-sparkle` | sparkle colour and glow |

Slots: card text, the chips, and the `[data-ik-palette="..."]` rules that set `--ik-c1` to `--ik-c4`. Add a rule, a chip and a matching `__swatch` rule for a new palette.

## Behaviour
The script marks the clicked chip, sets `data-ik-palette` on the root, and remembers the choice in `localStorage` under `ik:gradient-shift` (only a name it knows is accepted back). The slide and the glow are CSS. The sparkles twinkle on a 5-second CSS loop. With reduced motion the slide, glow and sparkles stop and palette changes are instant.

## Accessibility
Chips are buttons with `aria-pressed` and visible focus. The card has a dark panel, so text keeps over 7:1 contrast on every palette. Movement is very slow; nothing flashes.

## Remix ideas
- Holographic sticker sheet: add a thin rainbow edge and a glitter dither over the gradient.
- Time-of-day sky: choose the palette from the visitor's clock (dawn, noon, dusk, night).
- Lava-lamp pastel: more radial blobs of the four colours instead of one linear slide.
