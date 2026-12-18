# Fairy lights string
Three swags of tiny coloured bulbs that twinkle out of step, with a three-way switch.

## What it is
A string of fairy lights draped across the top of a page. Each bulb has its own colour and its own twinkle timing, and a small switch cycles twinkle, steady and off.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [divergentrays.com](https://divergentrays.com/) - Lights wrapped around palm trunk and fronds.

## Anatomy
- `.ik-fairy-lights-string` - root, tokens and `data-ik-mode`
- `__svg` - the drawing (decorative); `__wire` is the cable
- `__bulb` (with `--pink`, `--teal`, `--gold`, `--violet`) - one group per bulb, with `__cap`, `__glow`, `__glass`, `__shine`
- `__switch` - the button under the string

## Customise
| Token | Controls |
|---|---|
| `--ik-wire`, `--ik-cap` | cable and sockets |
| `--ik-warm`, `--ik-pink`, `--ik-teal`, `--ik-gold`, `--ik-violet` | the five bulb colours |
| `--ik-twinkle` | duration of one twinkle |

Slots: bulb colour classes, the switch text, `data-ik-mode` (`twinkle`, `steady` or `off`). Each bulb takes `--i` for its timing offset.

## Behaviour
The switch cycles the three modes and remembers the choice in `localStorage` under `ik:fairy-lights-string`. Twinkle is a slow CSS opacity pulse (2.4s, well under three flashes a second, and never fully dark). Reduced motion leaves the bulbs steady.

## Accessibility
Bulbs are `aria-hidden`; the switch is a button with live text. Keyboard focus is outlined.

## Remix ideas
- Paper lanterns in place of bulbs for a summer-festival look.
- Chunky retro big-bulb string in red, green and blue.
- A single drooping row of tiny stars for a minimal night header.
