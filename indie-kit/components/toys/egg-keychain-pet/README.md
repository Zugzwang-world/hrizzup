# Egg keychain pet
A clickable egg-shaped keychain pet with a tiny LCD, three buttons and a creature that hatches, grows and needs care.

## What it is
A pocket virtual pet in a speckled lilac egg on a key ring. Warm the egg with B until it hatches, then use A to pick FEED, PLAY, LAMP or CLEAN and B to do it. Hunger and fun drain, mess appears, and after a while the baby grows ears.

## Seen on
[nenrikido.neocities.org](https://nenrikido.neocities.org/): a clickable tamagotchi-style link and an embedded pet on the page. Ours is an original rebuild of the idea, with our own art and code.

## Anatomy
- `.ik-egg-keychain-pet` - root and tokens
- `__chain`, `__ring` - the key ring
- `__shell`, `__brand`, `__hint` - the egg and its printing
- `__bezel`, `__lcd` - the screen; `__menu` icons, `__view` pixel picture (SVG), `__text` message line
- `__keys`, `__key` - buttons A, B, C
- `__new` - start a new egg

## Customise
| Token | Controls |
|---|---|
| `--ik-shell`, `--ik-shell-dark`, `--ik-shell-light` | egg colours |
| `--ik-lcd`, `--ik-lcd-ink` | screen colours |
| `--ik-key`, `--ik-key-dark` | button colours |
| `--ik-ink` | printed text |
| `--ik-font` | screen font |
| `--ik-size` | overall width |

Slots: the brand line, menu labels, `data-ik-tick` (milliseconds per game tick), and the 12 by 12 pixel pictures in script.js.

## Behaviour
State (stage, hearts, mess, lamp, age) is saved in `localStorage` under `ik:egg-keychain-pet`. A slow tick lowers food and fun and drops the odd mess while the lamp is on and the tab is visible. The picture bobs every 0.7 seconds unless reduced motion is on.

## Accessibility
Real labelled buttons, visible focus, a polite live region for the LCD line. Pixel art is decorative. With reduced motion the creature stays still and the egg does not wobble.

## Remix ideas
- A glow-in-the-dark ghost shell with a dark LCD and neon pixels.
- A strawberry-shaped pet with a pink screen and heart buttons.
- A hand-drawn paper version with ink-blot pixels on cream.
