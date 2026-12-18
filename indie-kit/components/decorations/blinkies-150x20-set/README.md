# Blinkies (150x20 set)
Eight tiny animated 150 by 20 banners drawn in CSS: scrolling text, blinking cat, bobbing ghost, static, drips and more.

## What it is
The little animated banners people collected on the old web, rebuilt with no image files. Every size comes from one token, `--ik-scale`, so the same blinkie can sit at true size (1) or be shown big (the demo uses 2.4).

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fairygore.neocities.org](https://fairygore.neocities.org/) - Dense grid of small animated banners, many flashing or holographic, each linking to an interest.
- [anlucas.neocities.org](https://anlucas.neocities.org/) - Pink banner of two rows of flickering star gifs around a 'celebrating 10 years' caption.
- [antikrist.lol](https://antikrist.lol/) - Four blinkies and an orca gif in a row.
- [artwork.neocities.org](https://artwork.neocities.org/) - Nine animated character badges with hover labels.
- [blinkie-net.neocities.org](https://blinkie-net.neocities.org/) - Animated character gif doubling as the enter link.
- [combatbaby.neocities.org](https://combatbaby.neocities.org/) - Dozens of animated blinkie pairs in stacked rows, with an emoticon strip.

## Anatomy
- `.ik-blinkies-150x20-set` - root, one per blinkie; variants `--coffee`, `--cats`, `--ghost`, `--static`, `--moon`, `--pizza`, `--offline`, `--slime`
- `__icon` - the small picture on the left (optional)
- `__text` - the words; `__run` is the scrolling copy, `__cursor` the blinking underscore
- `__pause` - demo button that pauses all blinkies
- `.is-paused` - added to every blinkie by the script

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | size multiplier (1 = true 150x20) |
| `--ik-bg`, `--ik-edge`, `--ik-ink` | background, outline, text |
| `--ik-font` | the pixel font stack |
| `--ik-speed` | spare timing token for your own variants |

Slots: the words, the `aria-label`, and the variant class. A new blinkie is a new modifier setting the three colours plus one keyframe.

## Behaviour
CSS only does the animation. The script wires the pause button and starts paused when the visitor prefers reduced motion. Nothing is stored.

## Accessibility
Each blinkie is `role="img"` with a text label, the inner decoration is `aria-hidden`. The pause button reports state with `aria-pressed`. No area flashes more than three times a second.

## Remix ideas
- A set of tiny pastel kawaii blinkies with heart and cloud icons.
- Terminal-green status blinkies ("uptime 99%") for a server-nerd page.
- Pixel-font horoscope blinkies that change with the date.
