# Under construction banner
Marching hazard stripes, a wobbling digging sign and a playable progress bar for a page that is never quite finished.

## What it is
The old "under construction" notice, grown up into a small panel: animated yellow-black tape top, middle and bottom, a warning sign drawn in inline SVG, a headline, a striped progress bar and a checklist of rooms that tick off as the bar fills.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [displayman.neocities.org](https://displayman.neocities.org/) - Animated under-construction GIFs near the welcome heading.
- [foggybear42.site](https://foggybear42.site/home) - Construction sign graphic and strikethrough links mark work in progress.
- [liedown1.neocities.org](https://liedown1.neocities.org/) - Women-at-work animated GIF near the footer.
- [lilithpup.dev](https://lilithpup.dev/) - Warning box saying the site is still under construction.
- [ohmi.art](https://ohmi.art/) - WIP heading with warning icon banner at top.
- [pseudepigraph.neocities.org](https://pseudepigraph.neocities.org/) - Under construction banner image.

## Anatomy
- `.ik-under-construction-banner` - root, tokens and `data-ik-start`
- `__tape` - animated hazard stripe bars
- `__head`, `__sign`, `__title`, `__sub` - headline area
- `__meter`: `__label`, `__pct`, `__bar`, `__fill`, `__msg`, `__go`, `__reset`
- `__rooms` - checklist; each `li` has `data-ik-at`, the percentage at which it is done (`is-done`)

## Customise
| Token | Controls |
|---|---|
| `--ik-hazard-a`, `--ik-hazard-b` | the two stripe colours |
| `--ik-plate`, `--ik-ink` | headline plate and text |
| `--ik-panel`, `--ik-panel-ink` | lower panel |
| `--ik-fill` | progress colour |
| `--ik-font`, `--ik-body-font` | fonts |
| `--ik-stripe-speed` | stripe speed |

Slots: headline, sub line, room list (with `data-ik-at`), and `data-ik-start`.

## Behaviour
Each press of the biscuit button adds a few percent and a random note. The value is remembered in `localStorage` under `ik:under-construction-banner`. "Knock it down" returns to the start value. Reduced motion stops the stripes and the wobble.

## Accessibility
`role="progressbar"` with current value, a polite live region for notes, real buttons, strike-through plus a tick (not colour alone) for finished rooms.

## Remix ideas
- A neon cyber "SYSTEM UPDATING" overlay with a glowing bar.
- A cosy knitting version: a scarf that grows as the progress rises.
- A single slim banner strip to pin above any unfinished page.
