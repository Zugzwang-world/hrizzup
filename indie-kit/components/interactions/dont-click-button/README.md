# Don't-click button
A big red button with a sign telling you not to press it, which gets more dramatic with every press until it hands you a gold star.

## What it is
A classic bit of web mischief on an industrial warning panel. Each click moves the panel one stage along: the button wiggles, swells, sets off two lamps, tries to run away from the mouse, shrinks sheepishly and finally turns into a gold star. A small console line comments on every step.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [use.iframe.chat](https://use.iframe.chat/) - A Whoops section reading Made you look, lol; nothing happens.

## Anatomy
- `.ik-dont-click-button` - root, panel and tokens; `data-stage` (0 to 7) is the current stage
- `__plate`, `__sign` - the printed labels
- `__lamps` / `__lamp` - the two warning lamps
- `__well` - the dark dish the button sits in; the button runs around inside it
- `__btn` and `__cap` - the button and its caption
- `__say` - the live commentary line
- `__count` - press counter
- `__reset` - appears at the end

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | general text font |
| `--ik-plate` | panel colour |
| `--ik-ink` | text colour on the panel |
| `--ik-hazard`, `--ik-hazard-dark` | warning stripes and the reset button |
| `--ik-button`, `--ik-button-dark`, `--ik-button-light` | button body, side and highlight |
| `--ik-say` | commentary text colour |
| `--ik-scale` | button size (changed per stage) |
| `--ik-shake-time` | length of one wiggle |

Slots: the sign text, the plate text, and the `LINES` and `CAPS` arrays at the top of `script.js` (one entry per stage).

## Behaviour
Every click advances the stage and rewrites the caption and commentary. In stages 4 and 5 a mouse pointer entering the button makes it hop away, at most three times per stage. At stage 7 the button turns into a star and stays pressed; "Put the button back" resets everything. Nothing is stored. With reduced motion the stages still change but nothing wiggles, blinks or dodges.

## Accessibility
The button is a real `<button>`, fully usable by keyboard and never dodges keyboard or touch users. The commentary is an `aria-live` region so each reaction is announced. Lamps pulse at well under three times a second and stop entirely with reduced motion.

## Remix ideas
- A pastel kawaii "do not boop" button on a cloud that squeaks bigger with every boop.
- A terminal-style "rm -rf" confirm button that asks "are you sure?" in ever more panicked ways.
- A museum rope-and-plaque version: "Please do not touch the exhibit", escalating to a guard.
