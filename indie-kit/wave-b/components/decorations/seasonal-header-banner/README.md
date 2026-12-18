# Seasonal header banner
Wide CSS-drawn header scene (sky, sun, hills, trees, flecks) that re-dresses itself for winter, spring, summer or autumn from one attribute.

## What it is
A site-top banner picture you swap out as the year turns. Instead of four image files, the whole scene is drawn in CSS, and changing `data-ik-season` repaints the sky, hills, trees and falling flecks (snow, petals or leaves).

## Seen on
- teppyslayouts.neocities.org (https://teppyslayouts.neocities.org): below the top bar, a wide header picture dressed for the current season (winter holidays at fetch time).

## Anatomy
- `.ik-seasonal-header-banner` - root, holds the tokens and `data-ik-season`
- `__scene` - decorative layer: `__sun`, two `__hill`s, three `__tree`s and `__flecks`
- `__text` - centres `__title` and `__tag`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the title and tagline |
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient |
| `--ik-hill-back`, `--ik-hill-front` | hills |
| `--ik-tree`, `--ik-sun`, `--ik-fleck` | trees, sun, flecks |
| `--ik-title-color`, `--ik-title-shadow` | title, outline and tagline pill |
| `--ik-border` | double border |
| `--ik-height` | banner height |

Slots: the title, the tagline, and `data-ik-season` (`winter`, `spring`, `summer` or `autumn`).

## Behaviour
No script and no motion. Each season is a set of token values on `[data-ik-season]`; set the attribute by hand when the season changes.

## Accessibility
The scene is `aria-hidden`, so screen readers read only the title and tagline. Nothing animates, so reduced motion needs no change. The title has an outline in a dark token so it stays readable on every sky.

## Remix ideas
- Add a fifth season, such as `data-ik-season="spooky"`, with its own token set.
- Pick the season with a tiny script from the current month.
- Swap the flecks for stars and darken the sky for a night version.
