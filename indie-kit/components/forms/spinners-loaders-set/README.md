# Spinners and loaders
Three CSS-only waiting animations on index cards: a turning hourglass, a stepped pixel ring and bouncing dots, each with a pause button.

## What it is
Pick-and-lift "please wait" graphics. The hourglass drains, flips and drains again; the pixel ring chases a lit square round eight positions; the dots bounce in a wave. A tiny script adds the pause toggle only.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spinners-loaders-set` - one card; variants `--hourglass`, `--pixel`, `--dots`
- `__art` - the framed picture area
- `__glass`, `__sand-top`, `__sand-bottom`, `__stream` - hourglass parts
- `__ring` and its eight `<i>` squares - pixel ring
- `__dots` and three `<i>` - bouncing dots
- `__cap`, `__pause` - caption and pause button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-glass`, `--ik-sand`, `--ik-wood` | hourglass |
| `--ik-pixel` | pixel ring colour |
| `--ik-dot-a`, `--ik-dot-b` | dot colours |
| `--ik-speed` | base speed; others scale from it |

Slots: captions, button text.

## Behaviour
CSS keyframes run forever. Pause sets `animation-play-state: paused` through the `is-paused` class. Nothing is stored. With reduced motion the hourglass and dots hold still and the ring fades four times slower.

## Accessibility
Each picture is `role="img"` with a description. Pause buttons use `aria-pressed`. No fast flashing: the ring steps through a gradual fade at about 1.6 seconds per lap.

## Remix ideas
- A kawaii trio: spinning star, bobbing cloud, blinking eyes.
- A terminal set: `|/-\` spinner, `[===>   ]` and a blinking block cursor.
- A haunted set with a swinging pendulum, a flickering candle and a rolling eyeball.
