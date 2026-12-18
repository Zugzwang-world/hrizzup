# Bento grid home
A homepage made of chunky little boxes for about, status, local time, links, updates, a drawing and a high-five button.

## What it is
The "everything at a glance" homepage: a grid of named tiles of different sizes, each one a small fact about the person. It runs four columns, then two under 760px, then one under 440px.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bento-grid-home` - root and tokens
- `__grid` - the named-area grid
- `__tile` with modifiers `--about`, `--status`, `--clock`, `--links`, `--updates`, `--art`, `--poke`
- `__label`, `__name`, `__text`, `__big` - text parts
- `__time`, `__dot`, `__linklist`, `__updates`, `__button` - tile contents

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-ink`, `--ik-border` | text, border and shadow colour |
| `--ik-tile-a` to `--ik-tile-e` | the five tile colours |
| `--ik-gap` | space between tiles |
| `--ik-shadow` | hard drop shadow |

Slots: every tile's text; the SVG drawing; rearrange tiles by editing `grid-template-areas`.

## Behaviour
`script.js` shows local time (updated every 15 seconds, paused when the tab is hidden) and counts high fives, remembered in `localStorage` under `ik:bento-grid-home`. The status dot pulses; reduced motion stops it and the button's press movement.

## Accessibility
Native button and links with visible focus rings; the SVG is labelled; the dot is decorative; the clock is not a live region; contrast above 4.5:1.

## Remix ideas
- Glassy dark tiles with soft gradients for a modern developer portfolio.
- Pixel-art tiles with 8-bit borders and a chiptune "now playing" tile.
- Scattered, slightly rotated tiles that snap into the grid on hover.
