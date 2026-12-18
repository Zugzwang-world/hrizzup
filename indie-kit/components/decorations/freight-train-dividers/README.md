# Freight train dividers
Page dividers where a drawn freight train keeps rolling along a track.

## What it is
A divider you repeat down a page. Each one is a short window onto a track with a locomotive and two goods wagons that loop forever. Modifiers give a day, dusk or night sky, a slower train, or one going the other way.

## Seen on
- [onio.club](https://onio.club/): repeated animated freight-train images used as dividers. Ours is an original rebuild of the idea, drawn in inline SVG.

## Anatomy
- `.ik-freight-train-dividers` - root; holds the page content and one hidden `__defs` SVG with the train drawing
- `__rail` - one divider window (`--dusk`, `--night`, `--slow`, `--back` modifiers)
- `__strip` - the wide SVG that slides
- `__text` - demo paragraphs between dividers
- Drawing parts: `__loco`, `__car-a`, `__car-b`, `__wheel`, `__smoke`

## Customise
| Token | Controls |
|---|---|
| `--ik-sky`, `--ik-sky-dusk`, `--ik-sky-night` | skies |
| `--ik-loco`, `--ik-car-a`, `--ik-car-b` | train colours |
| `--ik-ground`, `--ik-ink` | track bed and outlines |
| `--ik-speed` | time for one train length (540px) to pass |
| `--ik-font`, `--ik-paper` | text and card |

Slots: set the colour tokens on a `__rail` to make your own variant.

## Behaviour
CSS slides the strip by exactly one train length and loops, so it never jumps. The script only pauses the animations while the tab is hidden. Reduced motion stops the train and the smoke.

## Accessibility
Each rail is `role="separator"`; the picture is `aria-hidden`.

## Remix ideas
- A pixel-art tram in a rainy city for a night page.
- A paper-cut boat drifting on a river between sections.
- A caterpillar crawling along a branch, very slowly.
