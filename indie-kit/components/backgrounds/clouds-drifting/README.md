# Drifting clouds
A blue sky with six puffy clouds drifting at different speeds and sizes over green hills, pure CSS, with a ruled-notebook card.

## What it is
A cheerful daytime background. Each cloud is one element: a rounded bar plus two circles from `::before` and `::after`, with an inset shade for the underside. Every cloud has its own size, height and pace and a negative start delay, so the sky is already busy at load.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-clouds-drifting` - root and tokens
- `__sky` - decorative layer (`aria-hidden`) holding `__sun`, `__cloud` (`--a` to `--f`) and `__hill` (`--far`, `--near`)
- `__card` - sample notebook card (`__stamp`, `__title`, `__text`, `__links`)

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient |
| `--ik-cloud`, `--ik-cloud-shade` | cloud colours |
| `--ik-drift` | base crossing time; each cloud multiplies it by its own `--ik-pace` |
| `--ik-sun`, `--ik-hill-far`, `--ik-hill-near` | scenery |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-accent`, `--ik-font` | the card |

Slots: card text. Copy a `__cloud` span and give it a new `top`, `--ik-s` (scale), `--ik-pace` and `animation-delay`.

## Behaviour
Pure CSS: one `translateX` keyframe from just off the left edge to past the right. With reduced motion the clouds stop and sit in fixed places.

## Accessibility
Decorative sky is `aria-hidden`. Card text is dark navy on cream (about 12:1). Nothing flashes.

## Remix ideas
- Sunset: orange-to-pink sky, clouds tinted peach on top and purple underneath.
- Pixel clouds: blocky 8-bit shapes with `steps()` movement on a 16-colour sky.
- Stormy day: grey clouds, darker sky, and a card styled as a weather-station printout.
