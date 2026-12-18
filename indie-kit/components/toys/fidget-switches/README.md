# Fidget switches and spinner
A grey control panel of satisfying things to fiddle with.

## What it is
Four toggle switches with lamps, a hazard-striped guard with a lift-up cover over a big red button that does nothing (and comments on it), a twelve-notch click dial, and a three-armed spinner you can throw. A counter tallies every fidget; Reset puts everything back.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fidget-switches` - root panel and tokens
- `__head` with `__title` and `__tally` / `__count`
- `__bank` of `__toggle` buttons (each with `__led`, `__lever`, `__name`)
- `__guard`: `__cover`, `__big`, `__note`
- `__dialbox`: `__dial`, `__needle`, `__notch`
- `__spinbox`: `__spinner`, `__rotor` arms, `__rpm`
- `__foot`: `__sound` and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-panel`, `--ik-panel-light`, `--ik-panel-dark` | panel and bevel |
| `--ik-ink`, `--ik-font` | text |
| `--ik-led-on`, `--ik-led-off` | lamps |
| `--ik-warn` | big button |
| `--ik-spinner` | spinner arms |
| `--ik-spin-friction` | how long the spinner coasts (about 0.97 to 0.995) |

Slots: panel title, switch names, the jokes in `NOTES`.

## Behaviour
Toggles flip with a short lever slide. The spinner follows a drag, remembers the speed at release and coasts with friction in a `requestAnimationFrame` loop that stops when it halts or the tab hides. Sounds are tiny WebAudio clacks, created only after you turn them on. Nothing is stored.

## Accessibility
Switches expose `role="switch"` and `aria-checked`; the cover announces `aria-expanded`; the big button is disabled until the cover is open. The spinner takes Enter or Space to flick. Reduced motion removes the lever and cover transitions (the spinner still spins when you throw it).

## Remix ideas
- A cream Bakelite radio-shack panel with brass toggles and VU lamps.
- A cute pastel "bubble" version with rubbery switches in candy colours.
- A cockpit panel in dark mode with green glow and a cracked glass guard.
