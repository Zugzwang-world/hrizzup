# Hanging sign
A wooden shop sign on chains that sways, flips and swings when pushed.

## What it is
A sign hangs from an iron bracket on a brick wall. It sways slowly all the time, a small tag lags behind it, the "Flip the sign" button turns it from OPEN to CLOSED, and "Give it a push" sets it swinging hard before it settles.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hanging-sign` - root, wall, tokens, `data-ik-side` (`open` or `closed`)
- `__arm` and `__scroll` - the iron bracket
- `__hang` and `__swing` - the pendulum (the pivot is the bracket)
- `__chains` and `__chain` - the two chains made of gradients
- `__board` with `__face--open` and `__face--closed` - the two sides of the plank
- `__tag` - the small tag hanging below
- `__controls` and `__btn` - the buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-brick`, `--ik-mortar` | the wall |
| `--ik-iron`, `--ik-chain` | metalwork |
| `--ik-wood`, `--ik-wood-dark` | the plank |
| `--ik-paint`, `--ik-paint-accent` | lettering |
| `--ik-sway`, `--ik-angle` | idle swing speed and size |
| `--ik-font` | sign font |

Slots: the text on each face and on the tag.

## Behaviour
Flip toggles `data-ik-side` and swaps which face is exposed to assistive tech. Push adds `data-ik-push`, which plays a decaying swing once, then the idle sway resumes. Nothing is stored. Reduced motion removes the sway, tag lag and flip animation.

## Accessibility
The hidden face is `aria-hidden`; the controls are native buttons with visible focus. Lettering is cream on dark wood, above 4.5 to 1.

## Remix ideas
- A neon sign tube hanging by cables for a night-market page.
- A pirate-ship wooden plank with rope instead of chains.
- A paper lantern sign for a noodle bar, glowing at the edges.
