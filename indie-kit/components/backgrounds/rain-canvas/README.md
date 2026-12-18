# Rain with splashes (canvas)
Slanted rain in two depths that lands on wet pavement in widening ripples, with a downpour slider and a glowing streetlamp.

## What it is
A moody rainy-night background. Each drop has a depth: far drops are short, faint and slow, near drops long, bright and fast, and each lands on its own row of the pavement, so the ground feels deep. When a drop lands it leaves an elliptical ripple that widens and fades. A CSS streetlamp and puddle sit behind the canvas.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rain-canvas` - root, tokens, `data-ik-density` and `data-ik-wind`
- `__street` - decorative scenery with `__lamp` and `__puddle` (`aria-hidden`)
- `__canvas` - drops and ripples (`aria-hidden`)
- `__card` - sample card (`__kicker`, `__title`, `__list`); `__control` and `__range` - the downpour slider

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom`, `--ik-ground` | the scene |
| `--ik-drop`, `--ik-ripple` | rain and ripple colours (read by the script) |
| `--ik-lamp` | the streetlamp glow |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-edge`, `--ik-card-accent`, `--ik-font` | the card |

Slots: card text, `data-ik-density` (0 to 1) and `data-ik-wind` (0 is straight down).

## Behaviour
The script keeps up to 700 drops and 90 ripples, moves them by elapsed time, and draws on a transparent canvas. Slider changes add or remove drops at once. It pauses in hidden tabs. With reduced motion one frame of rain is drawn and the slider only changes how much is drawn. Nothing is stored.

## Accessibility
Decorations are `aria-hidden`. The slider is a native range input with a visible label and focus ring. Card text is pale on a dark panel (over 11:1). Nothing flashes.

## Remix ideas
- Window pane: rain drawn as droplets that slide down a foggy glass with a blurred city behind.
- Neon rain: magenta and cyan streaks on a Tokyo-style night street.
- Gentle spring drizzle: slow green-tinted rain over a garden, with a daisy card.
