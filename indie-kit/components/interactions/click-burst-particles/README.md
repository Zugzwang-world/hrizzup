# Click burst (particles)
Click or tap anywhere and a burst of pixel confetti flies out, with a combo counter and optional sound.

## What it is
A satisfying "pop" for every click: square pixel particles fly out of the pointer in a ring, arc under a little gravity and fade, while a square shockwave ring expands. Fast repeated clicks build a combo for bigger bursts. The demo is a one-button arcade machine called POP-O-MATIC with a high-score board that counts your own pops.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-click-burst-particles` - root: the whole screen; holds `data-ik-count` and `data-ik-colors`
- `__field` - pointer-transparent layer that receives the particles
- `__bit` - one particle; `__ring` - the expanding shockwave
- `__hud`, `__stat`, `__score`, `__combo` - top bar with score and combo text
- `__main`, `__title`, `__lead`, `__button`, `__tip` - centre of the demo with the big button
- `__board`, `__scores`, `__you` - scoreboard
- `__foot`, `__small` - sound and reset buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | text fonts |
| `--ik-screen`, `--ik-ink` | screen and text colours |
| `--ik-neon`, `--ik-hot`, `--ik-gold` | accent colours |
| `--ik-button`, `--ik-button-dark` | big button face and shadow |
| `--ik-pop-time` | how long the shockwave ring lasts |

Slots: titles and copy, `data-ik-count` (particles per click) and `data-ik-colors` (particle colours, comma-separated).

## Behaviour
`pointerdown` anywhere on the root bursts at that point; Enter or Space on the big button bursts from its centre. Particles are animated with the Web Animations API and remove themselves when done; at most 180 exist. Clicks within 0.65 seconds build a combo up to x10, which adds particles. Sound is off until the visitor presses the sound button; it then plays a short synthesised blip per pop. The pop count is kept in `localStorage` (`ik:click-burst-particles`). With reduced motion there is no flying, only a fading outline ring.

## Accessibility
The effect layer is `aria-hidden` and ignores the pointer. The big button works with the keyboard, and the combo text sits in a polite live region. No particle flashes: each is small, short-lived and moves. Sound is opt-in with a labelled toggle.

## Remix ideas
- Cherry-blossom petals instead of squares for a spring-themed shrine.
- Tiny fireworks in gold on a midnight "new year" countdown page.
- Paw prints and fish bones popping out of a cat-shelter donation button.
