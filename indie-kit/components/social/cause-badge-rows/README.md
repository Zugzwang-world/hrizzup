# Cause badge rows
Shelves of small pixel badges for free software, privacy and small-web causes, each with a pledge line.

## What it is
A pledge wall: three labelled shelves of 88x31-style badges (scaled up a little) with raised bevels and different stripes. Hover, focus or tap one and its one-sentence pledge appears in a status bar underneath.

## Seen on
[arkmsworld.neocities.org](https://arkmsworld.neocities.org/front_porch.html): rows of small badges for free-software, privacy and web-hosting causes. Ours is an original rebuild of the idea with invented badges and slogans.

## Anatomy
- `.ik-cause-badge-rows` - root and tokens
- `__shelf` (`--code`, `--privacy`, `--host`) with `__name` - one cause per row
- `__row` and `__badge` - the badge link; its `data-pledge` holds the sentence
- `__pledge` - the status bar that shows the pledge

## Customise
| Token | Controls |
|---|---|
| `--ik-panel`, `--ik-ink` | panel and text colours |
| `--ik-code`, `--ik-privacy`, `--ik-host` | the three shelf colours |
| `--ik-badge-text` | badge text colour |
| `--ik-scale` | badge size multiplier on 88x31 |
| `--ik-font`, `--ik-pix` | heading and badge fonts |

Slots: shelves, badge text (`<b>` and `<i>`), `data-pledge`, the intro line. Link each badge to its cause by replacing `href="#"`.

## Behaviour
The script shows the hovered, focused or clicked badge's pledge and highlights it; leaving puts back the prompt. Clicks are suppressed in the demo only. No storage. Reduced motion removes the lift.

## Accessibility
Badges are real links reachable by keyboard; focus shows the pledge as well as hover. The pledge bar is a polite live region. Badge text is white on dark tones.

## Remix ideas
- Pastel kawaii badges with sparkle edges and rounded corners.
- Monochrome terminal badges in green on black with a blinking cursor.
- Enamel pins on a corkboard that jingle slightly when poked.
