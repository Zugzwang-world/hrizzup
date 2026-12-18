# City skyline at night background
Three layers of city towers slide past at different speeds under a crescent moon, with windows that flick on and off.

## What it is
A full-bleed canvas skyline. A far layer of hazy towers, a middle layer and a dark near layer drift sideways at different speeds, and nudge the other way as the pointer moves, so the city has depth. Windows glow warm, pale or cool; every fraction of a second one window in the nearer rows switches on or off. Red beacons pulse on aerials and a few stars twinkle. A small card on top proves text stays readable.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-city-skyline-night` - root, the full-bleed layer; holds tokens and `data-ik-*` settings
- `__canvas` - sky, moon, three skyline layers and windows (`aria-hidden`)
- `__card` - the demo content card: `__kicker`, `__title`, `__text`, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | card font |
| `--ik-sky-top`, `--ik-sky-mid`, `--ik-sky-glow` | the sky gradient; the glow colour also tints the haze on distant towers |
| `--ik-far`, `--ik-mid`, `--ik-near` | tower colours, back to front |
| `--ik-light-warm`, `--ik-light-pale`, `--ik-light-cool` | the three window colours |
| `--ik-card-bg`, `--ik-card-text` | card background and text |
| `--ik-card-edge`, `--ik-card-accent` | card border and accent |

Slots: all card text. Settings: `data-ik-seed` (a different number builds a different city) and `data-ik-drift="0"` (turn the sideways drift off; pointer parallax stays).

## Behaviour
The script paints the sky and each layer once to off-screen canvases, tiled wide enough to wrap. Each frame it slides the tiles by layer speed plus a pointer offset, and flips one window. The loop stops when the tab is hidden and the city is rebuilt on resize. With reduced motion it paints one still frame, with no drift, parallax, flicker or pulsing. Nothing is stored.

## Accessibility
The canvas is decorative and `aria-hidden`; the card is solid and high contrast. Motion is slow; the beacons pulse about once every 1.6 seconds and a window changes at most a few times a second, so nothing flashes. Reduced motion gives a still picture.

## Remix ideas
- Snowy dawn: pale blue sky, white-capped towers, smoke curling from chimneys.
- A neon "rain city" with magenta and cyan window lights and a shimmering wet street.
- A desert skyline at dusk with domes and minarets in warm terracotta.
