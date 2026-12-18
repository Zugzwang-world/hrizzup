# Old browser banners
Two "best viewed with" banners for invented 1990s browsers plus a resolution note that reads your real window size.

## What it is
The old webmaster's disclaimer, done properly: two bevelled banners naming browsers that never existed, and a line about the screen size the page was designed for. Here the note is alive: it reports your window size, comments on it, and a small gauge compares your window with the 800 by 600 target. A checkbox squeezes the page into a narrow column "like 1998".

## Seen on
[displayman.neocities.org](https://displayman.neocities.org/): best-viewed-in banners for two old browsers with a resolution note. Ours is an original rebuild of the idea, with our own invented browsers, art and code.

## Anatomy
- `.ik-old-browser-banners` - root and tokens (`is-squeezed` when narrowed)
- `__title` - heading
- `__pair`, `__banner` (`--gull`, `--pane`), `__logo`, `__text` - the two banners
- `__res`, `__gauge`, `__yours`, `__ideal` - the size gauge
- `__note`, `__line`, `__read`, `__size`, `__verdict`, `__pin` - resolution text and the squeeze checkbox
- `__fine` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | typefaces |
| `--ik-page`, `--ik-ink` | page and text |
| `--ik-gull-a`, `--ik-gull-b` | first banner |
| `--ik-pane-a`, `--ik-pane-b` | second banner |
| `--ik-light`, `--ik-shadow` | bevel edges |

Slots: browser names, taglines, `data-ik-width` and `data-ik-height` for the target resolution, and the verdict sentences.

## Behaviour
On load and when the window is resized (after a short pause) the script writes the window size, picks a verdict and redraws the gauge. The squeeze checkbox only narrows the card. Nothing is stored.

## Accessibility
Banners are links with real text. Colours keep strong contrast on the dark gradients. The logos spin only while a banner is hovered, and not at all under reduced motion.

## Remix ideas
- Add a third banner for a made-up phone browser with a tiny phone icon.
- A pastel "optimised for tea" badge set with a cup instead of a logo.
- A set of Win95-style push buttons with a screen-size dropdown.
