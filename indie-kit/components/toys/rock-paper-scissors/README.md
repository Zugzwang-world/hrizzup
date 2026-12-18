# Rock paper scissors
A cut-paper best-of match against a badger opponent.

## What it is
Choose rock, paper or scissors; both hands pump three times to a spoken countdown, then reveal. First to three wins the match (configurable). The opponent sometimes counters your previous move, so patterns get punished. Every round goes into a small win/loss log.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rock-paper-scissors` - root, tokens, `data-ik-first-to`; contains a hidden SVG `defs` with the three drawings
- `__top`: `__title`, `__score` (`__you`, `__bot`, `__goal`)
- `__arena`: two `__side` figures with `__card` and `__hand`, and the centre `__call` message
- `__picks`: three `__pick` buttons
- `__foot`: `__log` and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-card` | page and card paper |
| `--ik-ink` | outlines and text |
| `--ik-tape` | the tape strip |
| `--ik-you`, `--ik-bot`, `--ik-win` | accent colours |
| `--ik-wobble` | tilt of the cards |
| `--ik-font` | handwriting font |

Slots: title, opponent name, `data-ik-first-to`. The three drawings are SVG symbols inside the component.

## Behaviour
A round locks the buttons, runs a 3-beat countdown, then reveals and scores. The keys R, P and S also play. New match clears everything and any pending timers. Nothing is stored. With reduced motion there is no countdown or bobbing.

## Accessibility
Real buttons, visible dashed focus rings, `aria-live` score and result text. Winner is shown by a ring and by words, not colour alone.

## Remix ideas
- A pixel-art arcade version with a fight-game health bar per round.
- Wizard, dragon, knight on parchment, with a spell scroll log.
- Neon synthwave with glowing outlines and a scoreboard in a retro font.
