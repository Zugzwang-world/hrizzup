# Ocean depth zone home page
A one-column, image-heavy home page whose navigation is a grid of ocean depth zones.

## What it is
A starter home for a maximal, cheerful, slightly warned-about personal site: animated sea header, a warning box, a "choose the zone" menu, then rows of tiny badges. All names and art are invented.

## Seen on
[saskaw.neocities.org](https://saskaw.neocities.org): borrows the depth-zone navigation idea, the disclaimer block and the buttons, blinkies and stamps rows. Original rebuild; no text or art copied.

## Anatomy
- `__header` - animated title with bubbles and waves
- `__welcome` - greeting and owner intro
- `__notice` - warnings and the opt-in hum button (notice-warning-boxes)
- `__zones` - "choose the zone" grid of five image links and a depth gauge (ocean-depth-zone-nav)
- `__buttons` - six 88x31 badges (buttons-88x31-set)
- `__blinkies` - six scrolling 150x20 blinkies (blinkies-150x20-set)
- `__stamps` - five 99x56 stamps (stamps-99x56-set)
- `__footer` - credit line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | water and panel colours |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, headings, links |
| `--ik-border` | zone card frame |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-twinkle` | glow speed of deep zones |

Slots: zone names and `data-depth` / `data-note`, every badge text, the notice list.

## Behaviour
Hovering or focusing a zone writes its depth into the gauge. The hum button builds a WebAudio drone with a soft sonar ping every few seconds, only after a click, and stops when the tab hides. Nothing is stored. Reduced motion stops bubbles, waves, glow and scrolling blinkie text.

## Accessibility
Zones are real links, the gauge is a polite live region, art is `aria-hidden`, blinkie text is static in reduced motion. Warnings come before the menu.

## Remix ideas
- Space version: orbits instead of depth zones, stars for blinkies.
- Mountain version: base camp up to summit as the menu.
- A cosy cellar-shelf version with jam jars as the zone images.
