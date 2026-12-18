# Glitter shimmer box
A plum content box with a colour-shifting border, twinkling glitter dust, star sparkles and a button that turns the glitter up.

## What it is
The 2000s sparkle-graphic box, rebuilt with gradients. The border is a slowly sliding rainbow, two glitter layers twinkle out of step, and little four-point stars pop up and fade. The button cycles the glitter level.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-glitter-shimmer-box` - root; the sliding gradient is its padding (the border); `data-ik-level`
- `__inner` - the dark panel
- `__glitter` - two pseudo-element layers of dots
- `__sparks` and `__spark` - the star layer and the stars the script adds
- `__kicker`, `__title`, `__text`, `__list`, `__level` - content
- `__more` - the "More glitter" button

## Customise
| Token | Controls |
|---|---|
| `--ik-plum`, `--ik-plum-light` | panel colours |
| `--ik-ink`, `--ik-accent` | text colours |
| `--ik-glitter-a`, `--ik-glitter-b`, `--ik-glitter-c` | glitter dot colours |
| `--ik-border-a` to `--ik-border-d` | the four colours of the shimmering border |
| `--ik-font` | font stack |
| `--ik-shimmer-time` | border shimmer period |
| `--ik-spark-time` | life of a star |

Slots: all text and `data-ik-level` (1 a dusting, 2 medium, 3 extreme).

## Behaviour
The script adds a star at a random place every 0.7, 0.4 or 0.24 seconds depending on the level (at most 14 at once) and stops when the tab is hidden. The button cycles levels and releases a burst. With reduced motion nothing animates and no stars are added; the glitter stays visible.

## Accessibility
Decorative layers are `aria-hidden` and ignore the pointer. Nothing flashes: twinkles are slow fades and stars are small. The heading uses gradient text over a dark panel; the fallback colour is light as well.

## Remix ideas
- Silver and ice-blue frost for a winter page.
- Black box with gold dust for a fancy fan-club page.
- Greenhouse version: pollen motes drifting upwards in a leaf-green panel.
