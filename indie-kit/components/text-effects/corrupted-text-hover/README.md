# Corrupted text on hover
Text that breaks into noise characters and split colour ghosts while hovered or focused, then heals, on a haunted tape log.

## What it is
Mark any element with `data-ik-corrupt`. On hover or keyboard focus, more and more of its letters are swapped for block and symbol noise, the text splits into red and cyan ghosts and jitters by a pixel; when you leave it repairs itself.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ohmi.art](https://ohmi.art/) - Glitched text block with stacked diacritics as corrupted text.

## Anatomy
- `.ik-corrupted-text-hover` - root and tokens
- `[data-ik-corrupt]` - any line, heading or link that should corrupt
- `--bad` modifier - set while garbled (the colour ghosts and jitter)
- `__bar`, `__status` - the title strip; the status number changes on each hurt
- `__title`, `__line`, `__foot`, `__link` - demo content

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-border` | panel and frame |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-glitch-a`, `--ik-glitch-b` | the two ghost colours |
| `--ik-glow` | title glow |

Slots: any text; `data-ik-speed` sets milliseconds per scramble frame (minimum 20). Edit the `NOISE` string in the script for other debris.

## Behaviour
On `pointerenter` or `focus` an interval raises the share of garbled characters up to about half and re-rolls them each frame; on leave it falls back to zero and restores the text. Spaces are never garbled, so line breaks stay put. Nothing is stored. With reduced motion there is one fixed damaged frame, no timer.

## Accessibility
Real words live in `aria-label`, so screen readers do not hear noise. Elements are focusable (tabindex 0, or links) and corrupt on focus. The jitter is one pixel and slow; nothing flashes.

## Remix ideas
- Cute version: letters swap to hearts and stars instead of glitch blocks.
- A redacted-document look where hovered words are covered by black bars then revealed.
- Ancient-runes version that swaps Latin letters for made-up glyphs.
