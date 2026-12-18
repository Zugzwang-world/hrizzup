# Frosty hideout (stamps and flakes column)
A moody single-column hideout page with link stamps, falling flakes, a sparkle cursor trail and a credits block.

## What it is
A starter home page for a small personal hideout. Effects sit on top of calm content and can each be toggled.

## Seen on
[cco0orn.neocities.org](https://cco0orn.neocities.org): borrows the structure (title, stamp links, link sections, bio, update log, credits) and the idea of credited effect layers. All art and code here are original.

## Anatomy
- `__flakes` - canvas flake layer (`falling-snow`)
- `__pet` - CSS snowman pal (`cursor-pet-follower`)
- `__title` - site title
- `__controls` - effect switches
- `__stamps` - 99x56 link stamps (`stamps-99x56-set`)
- `__links` - link sections
- `__bio` - about text
- `__updates` - dated log (`changelog-update-log`)
- `__credits` - credits (`credits-list`); trail effect is `cursor-custom-set`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | colours of page and boxes |
| `--ik-text`, `--ik-accent`, `--ik-border` | text, links, outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: stamp text and colours, `data-ik-flakes` (flake count), all copy.

## Behaviour
Canvas flakes pause when the tab is hidden; under reduced motion they freeze and the trail and pet stop. Nothing is stored.

## Accessibility
Effects are `aria-hidden` and toggleable by keyboard; links have visible focus.

## Remix ideas
- Cherry-blossom petals on a pink page.
- Fireflies on a summer-night green.
- Swap the snowman for a pixel cat.
