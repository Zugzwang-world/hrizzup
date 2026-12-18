# Silly are-you-human check
A parody robot check: tick the box, then solve a deliberately daft picture or cat-leg puzzle to be declared human.

## What it is
A joke gate for a guestbook. It looks like a modern human-check widget but the puzzles are goofy, the failure messages are jokes, and nothing is actually protected. Use a real server-side check for anything that matters.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-captcha-joke` - root card
- `__check`, `__box`, `__lab`, `__logo` - the tick row
- `__panel`, `__head`, `__prompt` - the challenge area
- `__tiles` / `__tile` - 3x3 picture squares (Unicode glyphs)
- `__choices` / `__choice` - the multiple-choice variant
- `__msg` - result line; `__bar`, `__btn` - Verify and Different puzzle

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-edge`, `--ik-text` | card colours |
| `--ik-accent` | header and Verify button |
| `--ik-ok`, `--ik-bad` | result colours |
| `--ik-tile`, `--ik-tile-on`, `--ik-tile-size` | squares |

Slots: label text, `PUZZLES` in `script.js` (prompts, tiles, answers and jokes).

## Behaviour
Ticking the box opens a puzzle. Verify checks the answer; a wrong one shakes the panel with a joke, a right one ticks the box and shows a welcome. "Different puzzle" cycles three puzzles. Nothing is stored or sent.

## Accessibility
Checkbox and squares are real buttons with roles and pressed states. Results go to a `role="status"` region. Reduced motion removes shake and the spinning logo.

## Remix ideas
- A haunted version asking which squares contain a ghost.
- A pixel-art arcade "insert coin to prove you're human".
- A cottagecore one where you must identify the mushrooms you can't eat.
