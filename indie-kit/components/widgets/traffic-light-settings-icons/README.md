# Traffic-light settings icons
Three little hardware icons in the header: a traffic light for colour, a radio for sound and a monitor for the plain classic version.

## What it is
Instead of a settings page, three tiny icons sit in the site header. The traffic light lights green when colour is on and red when it is off (the page goes grey). The radio plays a soft synthesized tune. The monitor swaps the fancy page for a plain serif one.

## Seen on
[melonking.net](https://melonking.net/melon.html): a traffic-light icon toggling colour, a radio icon toggling sound and a monitor icon switching to a Classic version. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-traffic-light-settings-icons` - root; modifiers `--color`/`--mono`, `--classic`, `--sound`
- `__bar` with `__brand` and `__tools` - the header
- `__tool` buttons (`data-tool` = `color`, `sound` or `classic`) holding an inline SVG and a `__cap` caption
- `__page` with `__heading`, `__lede`, `__jars`, `__jar`, `__status` - sample content

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-ink` | page and text |
| `--ik-accent`, `--ik-accent-2` | heading and brand |
| `--ik-plate`, `--ik-plate-dark` | toolbar |
| `--ik-glass` | monitor icon screen |
| `--ik-label` | jar label paper |
| `--ik-lid-shade` | ridges on the jar lids |
| `--ik-font`, `--ik-classic-font` | fancy and classic fonts |
| `--ik-press-time` | colour fade |

## Behaviour
Colour and classic are remembered in `localStorage` (`ik:traffic-light-settings-icons`). Sound is never remembered: it starts only after a click, then plays a short looping melody with WebAudio and stops when switched off or when the tab is hidden. Reduced motion stops the spinning dial and fade.

## Accessibility
Buttons with `aria-pressed` and spoken state labels; a live status line repeats the three settings.

## Remix ideas
- Chunky arcade-cabinet buttons with LED rings.
- Paper cut-out icons stuck on with washi tape.
- Dials instead of toggles: colour saturation, volume and an "old web" fader.
