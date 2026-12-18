# Page transition set
Three ways for a page to arrive over the last one: a soft fade, a left-to-right wipe and a chunky checkerboard pixel dissolve.

## What it is
A motion preset for single-page sites and little page-in-a-window demos. Put `ik-page-transition-set` plus a variant on every page element; whenever a hidden page is shown (`hidden` removed, or `display` switched on) it plays its arrival animation and ends in its natural resting state. The demo shows the same two sample pages in three windows, one per variant.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-page-transition-set` - the page; holds the tokens, is `position: relative` with `overflow: hidden`
- `.ik-page-transition-set--fade` - opacity and a gentle settle from slightly larger
- `.ik-page-transition-set--wipe` - clip-path reveal from left to right
- `.ik-page-transition-set--pixel` - two checkerboard layers (`::before`, `::after`) that vanish in turn
- `[data-ik-entering]` - set by the demo script on the arriving page so it sits above the old one

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 0.3s to 2s | how long the arrival takes |
| `--ik-delay` | 0s to 1s | wait before it starts |
| `--ik-ease` | any `cubic-bezier()` | easing of the fade and the wipe |
| `--ik-scale` | 1 to 1.15 | how large the fade starts |
| `--ik-cover` | any colour | colour of the pixel blocks |
| `--ik-tile` | 6px to 40px | size of one pixel block |

Slots: the page contents; the variant class on each page.

## Behaviour
The motion is CSS only. The demo script swaps two pages inside a window: it shows the next one, keeps the old one underneath until `animationend`, then hides it. Nothing is stored. With reduced motion every variant is a 0.2 second fade and the pixel blocks are dropped.

## Accessibility
Pages are ordinary elements, so focus and reading order follow the DOM. The old page is hidden once the new one has landed. Nothing flashes: the pixel dissolve takes two stepped changes over the whole duration.

## Remix ideas
- A diary where pages "tear" in with a jagged clip-path instead of a straight wipe.
- Pixel dissolve in pastel hearts for a kawaii shrine, with `--ik-cover` set to pink.
- A slower dark fade with a faint zoom for a spooky gallery that opens room by room.
