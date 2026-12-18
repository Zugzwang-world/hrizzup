# Single door entrance
A drawn wooden door as the one link into the site.
## What it is
A splash-page entrance where one CSS-drawn door is the whole menu. It swings open on hover or keyboard focus.
## Seen on
[phantasmablahh.neocities.org](https://phantasmablahh.neocities.org/): a door picture as the only link. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-single-door-entrance__sign` sign above
- `__door` the link; `__frame`, `__glow`, `__leaf`, `__panel`, `__knob` the art
- `__label`, `__note` captions
## Customise
| Token | Meaning |
|---|---|
| `--ik-door` | door face |
| `--ik-glow` | light behind |
| `--ik-open-time` | swing time |
| `--ik-door-w` | door width |

Slots: sign text, label, note, link target.
## Behaviour
Pure CSS. Hover or focus opens the door in steps. Reduced motion removes the swing.
## Accessibility
One real link with a text label; focus ring on the frame.
## Remix ideas
- A cottage door with ivy.
- A neon club door that buzzes.
- A spaceship hatch that irises open.
