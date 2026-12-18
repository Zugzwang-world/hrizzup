# Falling leaves (autumn) background
A dusk-orange sky where maple, oak and birch leaves tumble down past two bare branches onto a pile.

## What it is
A full-bleed canvas of drifting leaves. Each leaf has its own fall speed, sway, spin and flip, so it turns edge-on and back as it falls. Leaves are drawn from three hand-built outlines (a five-lobed maple, a wavy oak and a pointed birch) in four autumn colours. Moving the pointer across the page stirs up a small gust of wind. A parchment diary card sits on top.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-falling-leaves-autumn` - root, the full-bleed layer; holds tokens and `data-ik-*` settings
- `__canvas` - where the leaves are drawn (`aria-hidden`)
- `__branch` (`--left`, `--right`) - inline SVG branches at the top corners, with `__bark` and `__tuft-a/b/c`
- `__ground` - the pile of leaves along the bottom, drawn in CSS
- `__card` - the demo diary card: `__kicker`, `__title`, `__text`, `__label`, `__list`, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | card font |
| `--ik-sky-top`, `--ik-sky-bottom` | the sky gradient |
| `--ik-sun` | the glow low on the right |
| `--ik-leaf-1` to `--ik-leaf-4` | the four leaf colours (also the pile and branch tufts) |
| `--ik-ground` | the soil under the pile |
| `--ik-bark` | branch colour |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-accent` | the card |

Slots: all card text. Settings: `data-ik-leaves` (the most leaves on screen, default 38; fewer are used on small screens).

## Behaviour
The script spawns leaves scattered over the screen, moves them each frame and respawns any that reach the pile or leave the sides. Pointer movement adds a gust that fades out. The loop stops while the tab is hidden and rebuilds on resize. With reduced motion it paints a single still scatter of leaves and nothing moves. Nothing is stored.

## Accessibility
The canvas, branches and pile are decorative and `aria-hidden`. The card text is dark on parchment at high contrast, and leaves pass behind the card, never over it. Reduced motion gives a still picture; nothing flashes.

## Remix ideas
- Cherry blossom petals in pinks over a pale spring sky.
- Snowflakes and a blue dusk for a winter journal.
- Ghostly paper bats and pumpkin-orange leaves for a spooky October page.
