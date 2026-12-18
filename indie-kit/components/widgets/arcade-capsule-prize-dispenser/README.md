# Arcade capsule prize dispenser
A neon arcade prize machine with a big image button, a knob, a dropping capsule, synthesized sound and eight pixel stickers to collect.

## What it is
Push the red button, the knob turns, a capsule rolls down the chute, push again to pop it open and see which sticker you got. Eight pixel stickers in three rarities fill a shelf that is remembered between visits.

## Seen on
Inspired by [jamesland.org](https://jamesland.org/), which has a prize machine with a sound clip and an image button. Ours is an original rebuild of the idea, with our own machine, sounds and stickers.

## Anatomy
- `.ik-arcade-capsule-prize-dispenser` - root; `data-ik-state` is idle, turning, dropping, ready or opening
- `__machine` - `__marquee`, `__dome` (with `__ball`s), `__body` holding `__button`, `__knob`, `__chute`/`__capsule`, and `__tray`
- `__panel` - `__hint`, `__reveal` (`__art`, `__prize-name`, `__prize-rarity`), `__shelf` of `__slot`s, `__tools`

## Customise
| Token | Controls |
|---|---|
| `--ik-cabinet`, `--ik-cabinet-dark` | machine body |
| `--ik-neon`, `--ik-neon-2` | outlines, marquee glow |
| `--ik-button`, `--ik-button-dark` | the big button |
| `--ik-glass` | the dome |
| `--ik-panel`, `--ik-ink` | background and text |
| `--ik-drop-time` | capsule drop, 0.4s to 2s |

Prizes live in the `PRIZES` array in `script.js`: a name, a rarity (common, rare, shiny), two colours, a capsule colour and eight strings of eight characters that draw the sprite (`k` outline, `a` and `b` your colours, `w` white, `g` green, `.` empty).

## Behaviour
Press once to turn the knob and drop a capsule, press again to open it. Rarity is a weighted draw (60/30/10). Sounds (crank ticks, thud, a rising chime) are made with WebAudio and only exist after you press "Sound: off". Collected stickers are stored in `localStorage` under `ik:arcade-capsule-prize-dispenser`; "Empty the shelf" resets them. Reduced motion removes animation and shortens the waits.

## Accessibility
The button is a real `<button>` and is disabled while the machine is busy. A status line announces each step. The shelf slots carry the prize name once found. Nothing flashes faster than twice a second.

## Remix ideas
- Turn it into a bakery pastry dispenser with hand-drawn sugar sprites.
- Limit it to one pull a day for a daily-prize shrine.
- Swap the stickers for badges and use it to hand out guestbook rewards.
